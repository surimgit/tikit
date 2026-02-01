package com.tikit.backend.domain.pass.security.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.security.dto.SecurityAlertDetailResponse;
import com.tikit.backend.domain.pass.security.dto.SecurityAlertItem;
import com.tikit.backend.domain.pass.security.dto.SecurityAlertListResponse;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.security.entity.SecurityAlert;
import com.tikit.backend.domain.pass.security.entity.SecurityAlertSeverity;
import com.tikit.backend.domain.pass.security.repository.SecurityAlertRepository;
import com.tikit.backend.domain.pass.security.repository.SecurityTeamMemberRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

/**
 * 보안 알림 저장/조회 서비스
 * */
@Service
@RequiredArgsConstructor
public class SecurityAlertService {

    private final SecurityAlertRepository securityAlertRepository;
    private final SecurityTeamMemberRepository securityTeamMemberRepository;

    /**
     * 허가되지 않은 기기 태깅 알림을 DB에 저장한다.
     *
     * @param ownerUserId   기기 소유자 ID
     * @param groupId       권한 그룹 ID
     * @param device        태깅된 기기
     * @param cardId        태깅된 명함 ID(없으면 null)
     * @param passOwnerId   출입증 소유자 ID(없으면 null)
     * @param nfcUuid       태깅된 출입 토큰 원문
     * @param revokedCount  폐기된 그룹 토큰 수
     * @param title         알림 제목
     * @param message       알림 메시지
     * @return 저장된 보안 알림 엔티티
     */
    @Transactional
    public SecurityAlert recordUnauthorizedTaggingAlert(
            Long ownerUserId,
            Long groupId,
            NfcDevice device,
            Long cardId,
            Long passOwnerId,
            String nfcUuid,
            long revokedCount,
            String title,
            String message
    ){
        if(ownerUserId == null || groupId == null || device == null){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"security_alert","invalid_context");
        }

        SecurityAlert saved = securityAlertRepository.save(
                SecurityAlert.builder()
                        .ownerUserId(ownerUserId)
                        .groupId(groupId)
                        .deviceId(device.getDeviceId())
                        .deviceUid(device.getDeviceUid())
                        .deviceName(device.getName())
                        .locationName(device.getLocationName())
                        .cardId(cardId)
                        .passOwnerUserId(passOwnerId)
                        .nfcUuid(nfcUuid)
                        .revokedCount(revokedCount)
                        .severity(SecurityAlertSeverity.HIGH)
                        .title(title)
                        .message(message)
                        .relatedUrl(null)
                        .createdAt(LocalDateTime.now())
                        .build()
        );

        String relatedUrl = "/api/v1/security/alerts/"+saved.getAlertId();
        saved.changeRelatedUrl(relatedUrl);

        return saved;
    }

    /**
     * 보안 알림 목록 조회.
     *
     * <p>접근 범위: 기기 소유자 / 보안팀 멤버 / 출입증 소유자</p>
     */
    @Transactional
    public SecurityAlertListResponse list(Long userId, int page, int size){
        List<Long> ownerIds = resolveOwnerIdsForUser(userId);

        PageRequest pageable = PageRequest.of(
                page, size,
                Sort.by(Sort.Direction.DESC, "createdAt","alertId")
        );

        Page<SecurityAlert> result = securityAlertRepository
                .findByOwnerUserIdInOrPassOwnerUserId(ownerIds,userId,pageable);

        List<SecurityAlertItem> items = result.stream()
                .map(a -> new SecurityAlertItem(
                        a.getAlertId(),
                        a.getTitle(),
                        a.getMessage(),
                        a.getOwnerUserId(),
                        a.getDeviceId(),
                        a.getDeviceName(),
                        a.getLocationName(),
                        a.getGroupId(),
                        a.getCardId(),
                        a.getPassOwnerUserId(),
                        a.getRevokedCount(),
                        a.getSeverity() == null ? null : a.getSeverity().name(),
                        a.getCreatedAt()
                ))
                .toList();

        return new SecurityAlertListResponse(
                items,
                result.getNumber(),
                result.getSize(),
                result.getTotalElements(),
                result.getTotalPages()
        );
    }

    /**
     * 보안 알림 상세 조회.
     *
     * <p>접근 범위: 기기 소유자 / 보안팀 멤버 / 출입증 소유자</p>
     */
    @Transactional(readOnly = true)
    public SecurityAlertDetailResponse detail(Long userId, long alertId){
        SecurityAlert alert = securityAlertRepository.findById(alertId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"alertId","not_found"));

        if(!hasAccess(alert,userId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"alertId","not_allowed");
        }

        return new SecurityAlertDetailResponse(
                alert.getAlertId(),
                alert.getTitle(),
                alert.getMessage(),
                alert.getOwnerUserId(),
                alert.getDeviceId(),
                alert.getDeviceUid(),
                alert.getDeviceName(),
                alert.getLocationName(),
                alert.getGroupId(),
                alert.getCardId(),
                alert.getPassOwnerUserId(),
                alert.getNfcUuid(),
                alert.getRevokedCount(),
                alert.getSeverity() == null ? null : alert.getSeverity().name(),
                alert.getRelatedUrl(),
                alert.getCreatedAt()
        );
    }


    /* 내부 사용 메서드 */

    //접근 가능한 ownerUserId 목록을 중복 제거
    private List<Long> resolveOwnerIdsForUser(Long userId) {
        Set<Long> ownerIds = new LinkedHashSet<>();
        ownerIds.add(userId);

        securityTeamMemberRepository.findByUser_UserIdAndActiveTrue(userId)
                .forEach(m -> {
                    if (m.getOwnerUser() != null && m.getOwnerUser().getUserId() != null) {
                        ownerIds.add(m.getOwnerUser().getUserId());
                    }
                });

        return new ArrayList<>(ownerIds);
    }

    //SecurityAlert에 접근 가능 판별
    private boolean hasAccess(SecurityAlert alert, Long userId) {
        if (alert.getOwnerUserId() != null && alert.getOwnerUserId().equals(userId)) {
            return true;
        }
        if (alert.getPassOwnerUserId() != null && alert.getPassOwnerUserId().equals(userId)) {
            return true;
        }
        return securityTeamMemberRepository
                .existsByOwnerUser_UserIdAndUser_UserIdAndActiveTrue(alert.getOwnerUserId(), userId);
    }
}
