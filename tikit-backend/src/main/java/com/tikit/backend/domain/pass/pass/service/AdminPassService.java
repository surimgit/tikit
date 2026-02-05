package com.tikit.backend.domain.pass.pass.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceRepository;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroupMap;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupMapRepository;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.pass.pass.dto.*;
import com.tikit.backend.domain.pass.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.pass.entity.AccessPassStatus;
import com.tikit.backend.domain.pass.pass.entity.PassRequest;
import com.tikit.backend.domain.pass.pass.entity.PassRequestStatus;
import com.tikit.backend.domain.pass.pass.repository.AccessPassRepository;
import com.tikit.backend.domain.pass.pass.repository.PassRequestRepository;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import com.tikit.backend.domain.wallet.entity.RelationStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/**
 * 관리자 출입권한 통제 서비스
 * */
@Service
@RequiredArgsConstructor
public class AdminPassService {

    //권한 기본 부여 시간
    private static final int DEFAULT_PASS_HOURS = 24;

    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final RelationRepository relationRepository;
    private final AccessPassRepository accessPassRepository;
    private final PassRequestRepository passRequestRepository;
    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final NfcDeviceGroupMapRepository nfcDeviceGroupMapRepository;
    private final NfcDeviceRepository nfcDeviceRepository;
    private final NotificationService notificationService;
    private final PassRedisService passRedisService;

    /**
     * 임시 권한 부여
     * */
    @Transactional
    public PassAdminIssueResponse issue(long ownerUserId, PassAdminIssueRequest req){
        User owner = userRepository.findById(ownerUserId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_FORBIDDEN,"ownerUserId","not_found"));

        if(req.targetUserId() == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"targetUserId","required");
        }
        User target = userRepository.findById(req.targetUserId())
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND,"targetUserId","not_found"));

        if (req.targetCardId() == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "targetCardId", "required");
        }

        Card targetCard = cardRepository.findById(req.targetCardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "targetCardId", "not_found"));

        if (!targetCard.getOwner().getUserId().equals(req.targetUserId())) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "targetCardId", "not_owner");
        }

        //연결 검증
        boolean linked = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerUserId, targetCard.getCardId())
                .filter(r-> r.getStatus() == RelationStatus.LINKED)
                .isPresent();
        if(!linked){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"relation","not_linked");
        }
        //그룹 선택 ? 게이트 선택
        NfcDeviceGroup group = resolveGroup(req.groupId(), req.deviceId());
        //기기 보유자인지 검증
        if (group.getOwnerUser() == null || !group.getOwnerUser().getUserId().equals(ownerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "groupId", "not_owner");
        }
        NfcDevice device = null;
        if(req.deviceId() != null){
            device = nfcDeviceRepository.findById(req.deviceId())
                    .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceId", "not_found"));
        }

        //기간 기본값 적용
        LocalDateTime startAt = req.startAt() != null ? req.startAt() : LocalDateTime.now();
        LocalDateTime endAt = req.endAt() != null ? req.endAt() : startAt.plusHours(DEFAULT_PASS_HOURS);
        if(endAt.isBefore(startAt)){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"endAt","before_startAt");
        }

        AccessPass pass = AccessPass.builder()
                .card(targetCard)
                .nfcUuid(UUID.randomUUID().toString())
                .isMaster(false)
                .startAt(startAt)
                .endAt(endAt)
                .status(AccessPassStatus.ACTIVE)
                .group(group)
                .issuerUser(owner)
                .build();
        AccessPass saved = accessPassRepository.save(pass);

        PassTokenPayload payload = new PassTokenPayload(
                targetCard.getCardId(),
                group.getGroupId(),
                owner.getUserId(),
                group.getOwnerUser().getUserId(),
                startAt,
                endAt,
                false
        );
        passRedisService.storeToken(saved.getNfcUuid(), payload);

        //발급 로그 저장
        PassRequest pr = PassRequest.builder()
                .requesterUser(target)
                .issuerUser(owner)
                .card(targetCard)
                .group(group)
                .device(device)
                .status(PassRequestStatus.APPROVED)
                .startAt(startAt)
                .endAt(endAt)
                .reason(req.reason())
                .note(req.note())
                .build();
        passRequestRepository.save(pr);

        //알림
        notificationService.notifyUser(
                target.getUserId(),
                NotificationType.PASS_ISSUED,
                "임시 출입증 발급",
                "임시 출입 권한이 발급되었습니다.",
                "PASS:" + saved.getPassId()
        );

        return new PassAdminIssueResponse(saved.getPassId(),saved.getStatus().name());
    }

    /**
     * 임시 권한 제거
     * */
    @Transactional
    public PassAdminRevokeResponse revoke(long ownerUserId, long passId, PassAdminRevokeRequest req){
        userRepository.findById(ownerUserId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_FORBIDDEN,"ownerUserId","not_found"));


        AccessPass pass = accessPassRepository.findById(passId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND,"passId","not_found"));

        if(
                pass.getGroup() == null
                || pass.getGroup().getOwnerUser() == null
                || !pass.getGroup().getOwnerUser().getUserId().equals(ownerUserId)
        ){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"passId","not_group_owner");
        }


        pass.revoke(req != null ? req.reason() : null,LocalDateTime.now());

        passRedisService.revokeToken(pass.getNfcUuid());

        //알림
        notificationService.notifyUser(
                pass.getCard().getOwner().getUserId(),
                NotificationType.PASS_REVOKED,
                "임시 출입증 회수",
                "임시 출입 권한이 회수되었습니다.",
                "PASS:" + pass.getPassId()
        );
        return new PassAdminRevokeResponse("OK");
    }

    private NfcDeviceGroup resolveGroup(Long groupId, Long deviceId) {
        if (groupId == null && deviceId == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "groupId/deviceId", "required");
        }
        if (groupId != null) {
            return nfcDeviceGroupRepository.findById(groupId)
                    .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));
        }

        // deviceId만 들어온 경우: 해당 기기에 매핑된 그룹이 1개여야 함
        List<NfcDeviceGroupMap> maps = nfcDeviceGroupMapRepository.findByDevice_DeviceId(deviceId);
        if (maps.isEmpty()) {
            throw new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceId", "no_group");
        }
        if (maps.size() > 1) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "deviceId", "multiple_groups");
        }
        return maps.getFirst().getGroup();
    }
}
