package com.tikit.backend.domain.exchange.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.exchange.dto.ExchangeConfirmRequest;
import com.tikit.backend.domain.exchange.dto.ExchangeConfirmResponse;
import com.tikit.backend.domain.exchange.dto.ExchangeSessionCreateRequest;
import com.tikit.backend.domain.exchange.dto.ExchangeSessionCreateResponse;
import com.tikit.backend.domain.exchange.entity.ExchangeSession;
import com.tikit.backend.domain.exchange.entity.ExchangeSessionStatus;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import com.tikit.backend.domain.wallet.entity.Relation;
import com.tikit.backend.domain.wallet.entity.RelationStatus;
import com.tikit.backend.domain.wallet.entity.WalletSyncState;
import com.tikit.backend.domain.wallet.repository.WalletSyncStateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.*;

/**
 * Redis 기반 교환 세션 서비스
 * */
@Service
@RequiredArgsConstructor
public class ExchangeService {

    private static final Duration SESSION_TTL = Duration.ofMinutes(10);

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final RelationRepository relationRepository;
    private final WalletSyncStateRepository walletSyncStateRepository;
    private final NotificationService notificationService;

    /**
     * 교환 요청 즉시 확정 처리.
     *
     * <p>이미 교환된 관계면 재요청으로 간주하고 200/CONFIRMED를 반환한다.
     * (idempotent 처리)</p>
     */
    @Transactional
    public ExchangeSessionCreateResponse createSession(long userId, ExchangeSessionCreateRequest req){
        if (req.partnerUserId() == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "partnerUserId", "required");
        }
        if (req.partnerUserId().equals(userId)) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "partnerUserId", "self_not_allowed");
        }
        if (req.myCardId() == null || req.partnerCardId() == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "cardId", "required");
        }

        // 1) partnerCardId 소유자가 partnerUserId인지 최우선 검증
        Card partnerCard = cardRepository.findById(req.partnerCardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerCardId", "not_found"));

        if (partnerCard.getOwner() == null
                || !partnerCard.getOwner().getUserId().equals(req.partnerUserId())) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "partnerCardId", "not_owner");
        }

        // 2) partnerUserId 존재 확인
        userRepository.findById(req.partnerUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerUserId", "not_found"));

        // 3) myCardId 소유 확인
        Card myCard = cardRepository.findByCardIdAndOwner_UserId(req.myCardId(), userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "myCardId", "not_found"));

        // 4) 이미 연결된 관계면 409
        // 이미 연결된 관계라면 재요청으로 간주하고 200 OK + CONFIRMED 반환
        if (relationRepository.findByOwner_UserIdAndTargetCard_CardId(userId,
                partnerCard.getCardId()).isPresent()) {

            //본인 알람
            notificationService.notifyUser(
                    userId,
                    NotificationType.CARD_UPDATED,
                    "명함 교환 완료",
                    "이미 교환된 명함입니다.",
                    "EXCHANGE:" + partnerCard.getCardId()
            );

            // 파트너 알람
            notificationService.notifyUser(
                    req.partnerUserId(),
                    NotificationType.CARD_UPDATED,
                    "명함 교환 완료",
                    "이미 교환된 명함입니다.",
                    "EXCHANGE:" + myCard.getCardId()
            );
            return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString());
        }

        // 5) 관계 연결 + sync 업데이트 (양방향)
        User userA = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "userId", "not_found"));
        User userB = userRepository.findById(req.partnerUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerUserId", "not_found"));

        upsertRelation(userA, partnerCard);
        upsertRelation(userB, myCard);

        markWalletUpdated(userA, partnerCard.getCardId());
        markWalletUpdated(userB, myCard.getCardId());

        // 6) 알림 전송 (WS/FCM)
        notificationService.notifyUser(
                req.partnerUserId(),
                NotificationType.CARD_UPDATED,
                "명함 교환 완료",
                "새 명함이 도착했습니다.",
                "EXCHANGE:" + myCard.getCardId()
        );
        notificationService.notifyUser(
                userId,
                NotificationType.CARD_UPDATED,
                "명함 교환 완료",
                "새 명함이 도착했습니다.",
                "EXCHANGE:" + partnerCard.getCardId()
        );

        return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString());

    }
    /**
     * 교환 확정(상대 1회 코드 검증).
     * */
    @Transactional
    public ExchangeConfirmResponse confirmSession(long userId, String sessionId, ExchangeConfirmRequest req){
        ExchangeSession session = loadSession(sessionId);

        if (session == null) {
            throw new ApiException(ErrorCode.ERR_NOT_FOUND);
        }
        if (session.getStatus() == ExchangeSessionStatus.CONFIRMED) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "session",
                    "already_confirmed");
        }
        if (Instant.now().isAfter(session.getExpiresAt())) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "session", "expired");
        }
        if (!Objects.equals(userId, session.getCreatorUserId())
                && !Objects.equals(userId, session.getPartnerUserId())) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN);
        }
        if (req.partnerOneTimeCode() == null || req.partnerOneTimeCode().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "partnerOneTimeCode",
                    "required");
        }

        Long partnerId = Objects.equals(userId, session.getCreatorUserId())
                ? session.getPartnerUserId()
                : session.getCreatorUserId();

        if (partnerId == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "partnerId", "required");
        }

        String expectedHash = session.getCodeHashes().get(partnerId);
        if (expectedHash == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "code", "invalid");
        }

        String inputHash = hashOneTimeCode(req.partnerOneTimeCode());
        if (!Objects.equals(inputHash, expectedHash)) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "code", "mismatch");
        }

        session.getConfirmedUserIds().add(userId);

        boolean allConfirmed =
                session.getConfirmedUserIds().contains(session.getCreatorUserId())
                        &&
                        session.getConfirmedUserIds().contains(session.getPartnerUserId());

        if (allConfirmed) {
            session.setStatus(ExchangeSessionStatus.CONFIRMED);
            createRelationsIfConfirmed(session);
        }

        saveSession(session, remainingTtl(session));

        return new ExchangeConfirmResponse(sessionId, session.getStatus().name(),
                Instant.now().toString());
    }


    /**
     * Redis에서 객체 복구
     * */
    private ExchangeSession loadSession(String sessionId) {
        String key = sessionKey(sessionId);
        String raw = redisTemplate.opsForValue().get(key);
        if (raw == null) return null;
        try {
            return objectMapper.readValue(raw, ExchangeSession.class);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "session",
                    "deserialize_failed");
        }
    }

    /**
     * Redis에 세션 저장
     * */
    private void saveSession(ExchangeSession session, Duration ttl) {
        String key = sessionKey(session.getSessionId());
        try {
            String raw = objectMapper.writeValueAsString(session);
            redisTemplate.opsForValue().set(key, raw, ttl);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "session",
                    "serialize_failed");
        }
    }

    /**
     * 현재 시각부터 세션 만료 시각까지 남은 TTL 계산
     * */
    private Duration remainingTtl(ExchangeSession session) {
        long seconds = Duration.between(Instant.now(),
                session.getExpiresAt()).getSeconds();
        return Duration.ofSeconds(Math.max(1, seconds));
    }

    /**
     * Redis Key 네임스페이싱
     * {@code exchange:session:{sessionId}}
     * */
    private String sessionKey(String sessionId) {
        return "exchange:session:" + sessionId;
    }

    /**
     * 6자리 일회용 숫자 코드 생성
     * */
    private String generateOneTimeCode() {
        SecureRandom random = new SecureRandom();
        int value = 100000 + random.nextInt(900000);
        return String.valueOf(value);
    }

    /**
     * SHA-256 기반 단방향 해시 생성
     * */
    private String hashOneTimeCode(String code) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] hash = md.digest(code.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "hash", "failed");
        }
    }

    /**
     * 확정된 세션에 대해 관계를 생성
     * */
    private void createRelationsIfConfirmed(ExchangeSession session){
        if(session.getStatus() != ExchangeSessionStatus.CONFIRMED){
            throw new ApiException(ErrorCode.ERR_CONFLICT, "session", "not_confirmed");
        }

        Long userAId = session.getCreatorUserId();
        Long userBId = session.getPartnerUserId();
        Long cardAId = session.getCreatorCardId();
        Long cardBId = session.getPartnerCardId();

        if (userAId == null || userBId == null || cardAId == null || cardBId == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "exchange", "missing_data");
        }

        User userA = userRepository.findById(userAId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));
        User userB = userRepository.findById(userBId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));

        Card cardA = cardRepository.findById(cardAId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));
        Card cardB = cardRepository.findById(cardBId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (!cardA.getOwner().getUserId().equals(userAId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "myCardId", "not_owner");
        }
        if (!cardB.getOwner().getUserId().equals(userBId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "partnerCardId", "not_owner");
        }

        upsertRelation(userA, cardB);
        upsertRelation(userB, cardA);
        markWalletUpdated(userA, cardB.getCardId());
        markWalletUpdated(userB, cardA.getCardId());
    }

    /**
     * 관계가 이미 있으면 LINKED로 갱신, 없으면 생성 - DB upsert
     */
    private void upsertRelation(User owner, Card targetCard) {
        relationRepository.findByOwner_UserIdAndTargetCard_CardId(
                owner.getUserId(), targetCard.getCardId()
        ).ifPresentOrElse(
                Relation::markLinked,
                () -> {
                    Relation rel = Relation.builder()
                            .owner(owner)
                            .targetCard(targetCard)
                            .status(RelationStatus.LINKED)
                            .build();
                    relationRepository.save(rel);
                }
        );
    }

    /**
     * 명함첩 동기화 상태 갱신.
     *
     * <p>pendingCardIds에 카드 ID를 추가하고 lastUpdateId를 증가시킨다.</p>
     */
    private void markWalletUpdated(User owner, Long updatedCardId) {
        if (owner == null || owner.getUserId() == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "owner", "invalid");
        }
        if (updatedCardId == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "cardId", "required");
        }

        WalletSyncState state = walletSyncStateRepository.findById(owner.getUserId())
                .orElseGet(() -> WalletSyncState.builder()
                        .ownerId(owner.getUserId())
                        .owner(owner)
                        .lastUpdateId(0L)
                        .pendingCardIds("[]")
                        .occurredAt(LocalDateTime.now())
                        .build());

        List<Long> pending = parsePendingIds(state.getPendingCardIds());
        if (!pending.contains(updatedCardId)) {
            pending.add(updatedCardId);
        }

        state.bumpUpdateId();
        state.updatePendingCardIds(writePendingIds(pending));
        state.updateOccurredAt(LocalDateTime.now());

        walletSyncStateRepository.save(state);
    }

    /**
     * pendingCardIds(JSON Array)를 List<Long>으로 변환.
     */
    private List<Long> parsePendingIds(String json) {
        if (json == null || json.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(json,
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Long.class));
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "pendingCardIds", "deserialize_failed");
        }
    }

    /**
     * List<Long>을 JSON Array 문자열로 변환.
     */
    private String writePendingIds(List<Long> ids) {
        try {
            return objectMapper.writeValueAsString(ids);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "pendingCardIds",
                    "serialize_failed");
        }
    }

}
