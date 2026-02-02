package com.tikit.backend.domain.pass.pass.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.pass.device.entity.NfcDevice;
import com.tikit.backend.domain.pass.device.repository.NfcDeviceRepository;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupMapRepository;
import com.tikit.backend.domain.pass.group.repository.NfcDeviceGroupRepository;
import com.tikit.backend.domain.pass.pass.dto.*;
import com.tikit.backend.domain.pass.pass.entity.AccessPass;
import com.tikit.backend.domain.pass.pass.entity.AccessPassStatus;
import com.tikit.backend.domain.pass.pass.repository.AccessPassRepository;
import com.tikit.backend.domain.pass.security.entity.SecurityAlert;
import com.tikit.backend.domain.pass.security.repository.SecurityTeamMemberRepository;
import com.tikit.backend.domain.pass.security.service.SecurityAlertService;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 출입권 임시발행증 / Token 처리 서비스
 * */
@Service
@RequiredArgsConstructor
public class PassService {

    //ticket ttl 설정
    private static final Duration TICKET_TTL = Duration.ofMinutes(30);
    protected static final Duration MAX_TOKEN_TTL = Duration.ofDays(14);

    private static final String SECURITY_REVOKE_REASON = "허가되지 않은 기기 태깅";

    private final PassRedisService passRedisService;
    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final NfcDeviceRepository nfcDeviceRepository;
    private final NfcDeviceGroupRepository nfcDeviceGroupRepository;
    private final NfcDeviceGroupMapRepository nfcDeviceGroupMapRepository;
    private final AccessPassRepository accessPassRepository;
    private final NotificationService notificationService;
    private final SecurityTeamMemberRepository securityTeamMemberRepository;
    private final SecurityAlertService securityAlertService;

    /**
     * 출입 티켓 발급
     *
     */
    public PassTicketIssueResponse issueTicket(Long issuerUserId, PassTicketIssueRequest req) {
        if (issuerUserId == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "issuerUserId", "empty");
        }

        LocalDateTime now = LocalDateTime.now();

        Card card = cardRepository.findById(req.cardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "cardId", "not_found"));

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(req.groupId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));

        if (!group.getOwnerUser().getUserId().equals(issuerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "groupId", "not_owner");
        }

        LocalDateTime endAt = now.plusSeconds(MAX_TOKEN_TTL.getSeconds());

        PassTicketPayload payload = new PassTicketPayload(
                issuerUserId,
                card.getCardId(),
                group.getGroupId(),
                now,
                endAt,
                req.isMaster() != null && req.isMaster(),
                null
        );

        String ticketId = passRedisService.issueTicket(payload, TICKET_TTL);
        return new PassTicketIssueResponse(ticketId, now.plusSeconds(TICKET_TTL.getSeconds()));
    }

    /**
     * 티켓 교환(출입 토큰 발급)
     *
     */
    @Transactional
    public PassTicketExchangeResponse exchangeTicket(Long issuerUserId, PassTicketExchangeRequest req)
    {
        PassTicketPayload ticket = passRedisService.consumeTicket(req.ticketId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "ticketId", "expired_or_invalid"));

        if (!ticket.issuerUserId().equals(issuerUserId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "ticketId", "not_owner");
        }

        NfcDeviceGroup group = nfcDeviceGroupRepository.findById(ticket.groupId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "groupId", "not_found"));

        User issuer = userRepository.findById(ticket.issuerUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "issuerUserId",
                        "not_found"));

        Card card = cardRepository.findById(ticket.cardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "cardId", "not_found"));

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime endAt = now.plusSeconds(MAX_TOKEN_TTL.getSeconds());

        AccessPassStatus status = AccessPassStatus.ACTIVE;

        String nfcUuid = UUID.randomUUID().toString().replace("-", "");
        PassTokenPayload tokenPayload = new PassTokenPayload(
                card.getCardId(),
                group.getGroupId(),
                issuer.getUserId(),
                group.getOwnerUser().getUserId(),
                now,
                endAt,
                ticket.isMaster()
        );

        passRedisService.storeToken(nfcUuid, tokenPayload);

        AccessPass pass = AccessPass.builder()
                .card(card)
                .group(group)
                .issuerUser(issuer)
                .nfcUuid(nfcUuid)
                .isMaster(ticket.isMaster())
                .startAt(now)
                .endAt(endAt)
                .status(status)
                .build();

        accessPassRepository.save(pass);

        return new PassTicketExchangeResponse(nfcUuid, now, endAt, group.getGroupId());
    }

    /**
     * 태깅 검증
     *
     */
    @Transactional
    public PassVerifyResponse verifyTag(String deviceToken, PassVerifyRequest req) {
        if (deviceToken == null || deviceToken.isBlank()) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "deviceToken", "empty");
        }

        NfcDevice device = nfcDeviceRepository.findByDeviceUid(req.deviceUid())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "deviceUid", "not_found"));

        String tokenHash = sha256Hex(deviceToken);
        if (!tokenHash.equals(device.getAuthToken())) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "deviceToken", "invalid");
        }

        Optional<PassTokenPayload> tokenOpt = passRedisService.findToken(req.nfcUuid());
        if (tokenOpt.isEmpty()) {
            return new PassVerifyResponse(false, "TOKEN_NOT_FOUND");
        }

        PassTokenPayload token = tokenOpt.get();
        LocalDateTime now = LocalDateTime.now();

        if (now.isBefore(token.startAt())) {
            return new PassVerifyResponse(false, "NOT_ACTIVE");
        }
        if (now.isAfter(token.endAt())) {
            return new PassVerifyResponse(false, "EXPIRED");
        }

        boolean allowed = nfcDeviceGroupMapRepository
                .existsByGroup_GroupIdAndDevice_DeviceId(token.groupId(), device.getDeviceId());
        if (!allowed) {
            handleUnauthorizedTagging(
                    token.ownerUserId(),
                    token.groupId(),
                    device,
                    token.cardId(),
                    req.nfcUuid()
            );
            return new PassVerifyResponse(false, "UNAUTHORIZED_DEVICE");
        }
        return new PassVerifyResponse(true, "ALLOWED");
    }

    /**
     * 허가되지 않은 기기 태깅 발생 시 보안 처리:
     * 1) 권한 그룹 토큰 전부 폐기(REDIS)
     * 2) 그룹 내 출입증 DB 일괄 REVOKED 처리(감사/이력 반영)
     * 3) 기기 소유자 + 보안팀 + 출입증 소유자 알림 발송
     *
     * @param ownerUserId 기기 소유자 ID
     * @param groupId     권한 그룹 ID
     * @param device      태깅된 기기
     * @param cardId      태깅된 출입증 명함 ID (없으면 null)
     * @param nfcUuid     태깅된 출입증 nfcUuid
     */
    protected void handleUnauthorizedTagging(
            Long ownerUserId,
            Long groupId,
            NfcDevice device,
            Long cardId,
            String nfcUuid
    ) {
        if (ownerUserId == null || groupId == null || device == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "security", "invalid_context");
        }

        LocalDateTime now = LocalDateTime.now();

        // 1) 그룹 토큰 전부 폐기(REDIS)
        long revokedCount = passRedisService.revokeGroupTokens(groupId);

        // 2) 그룹 내 DB 출입증 일괄 REVOKED 처리
        accessPassRepository.revokeGroupPasses(
                groupId,
                now,
                SECURITY_REVOKE_REASON,
                List.of(AccessPassStatus.ACTIVE, AccessPassStatus.PENDING)
        );

        Long passOwnerId = resolveCardOwnerId(cardId);

        String title = "보안 알림";
        String message = buildSecurityAlertMessage(device, cardId, revokedCount);

        // 3) 보안 알림 이벤트 저장 + relatedUrl 생성
        SecurityAlert alert = securityAlertService.recordUnauthorizedTaggingAlert(
                ownerUserId,
                groupId,
                device,
                cardId,
                passOwnerId,
                nfcUuid,
                revokedCount,
                title,
                message
        );

        String relatedUrl = alert.getRelatedUrl();

        // 4) 알림 대상 수집 (중복 제거) - linkedHashSet 사용
        Set<Long> targets = new LinkedHashSet<>();
        targets.add(ownerUserId);


        securityTeamMemberRepository.findByOwnerUser_UserIdAndActiveTrue(ownerUserId)
                .forEach(m->{
                    if (m.getUser() != null && m.getUser().getUserId() != null) {
                        targets.add(m.getUser().getUserId());
                    }
                });
        if(passOwnerId != null){
            targets.add(passOwnerId);
        }
        for(Long targetId : targets){
            notificationService.notifyUser(
                    targetId,
                    NotificationType.SECURITY_ALERT,
                    title,
                    message,
                    relatedUrl
            );
        }
    }

    /* 내부 사용 메서드 */

    /**
     * SHA-256 해시 문자열 생성.
     */
    private String sha256Hex(String raw) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "hash", "sha256_fail", e);
        }
    }

    /**
     * 보안 알림 메시지 구성.
     *
     * @param device       태깅된 기기
     * @param cardId       태깅된 출입증 명함 ID (없으면 null)
     * @param revokedCount 폐기된 그룹 토큰 수(REDIS 기준)
     * @return 알림 메시지
     */
    protected String buildSecurityAlertMessage(NfcDevice device, Long cardId, long revokedCount) {
        String cardPart = (cardId == null) ? "알 수 없음" : String.valueOf(cardId);
        String deviceName = (device.getName() == null || device.getName().isBlank())
                ? "미지정" : device.getName();
        String location = (device.getLocationName() == null || device.getLocationName().isBlank())
                ? "미지정" : device.getLocationName();

        return "허가되지 않은 기기 태깅 감지. 카드ID=" + cardPart
                + ", 기기=" + deviceName
                + ", 위치=" + location
                + ", 폐기된그룹토큰=" + revokedCount;
    }

    /**
     * 출입증 소유자(명함 소유자) ID 조회.
     *
     * @param cardId 출입증 명함 ID
     * @return 명함 소유자 ID (없으면 null)
     */
    private Long resolveCardOwnerId(Long cardId) {
        if (cardId == null) return null;
        return cardRepository.findById(cardId)
                .map(c -> c.getOwner() == null ? null : c.getOwner().getUserId())
                .orElse(null);

    }
}