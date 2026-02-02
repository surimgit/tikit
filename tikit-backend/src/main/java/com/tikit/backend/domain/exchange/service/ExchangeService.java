package com.tikit.backend.domain.exchange.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.exchange.dto.*;
import com.tikit.backend.domain.exchange.entity.ExchangeGroupSession;
import com.tikit.backend.domain.exchange.entity.ExchangeGroupSessionStatus;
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
    //그룹 교환
    private static final Duration DEFAULT_GROUP_TTL = Duration.ofMinutes(15);
    private static final Duration MAX_GROUP_TTL = Duration.ofMinutes(30);
    private static final int MAX_GROUP_PARTICIPANTS = 200; // 숫자만 바꾸면 제한 변경
    private static final String GROUP_SESSION_KEY_PREFIX = "exchange:group:session:";
    private static final String GROUP_CODE_KEY_PREFIX = "exchange:group:code:";
    private static final String BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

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
                NotificationType.CARD_EXCHANGED,
                "명함 교환 완료",
                "새 명함이 도착했습니다.",
                "EXCHANGE:" + myCard.getCardId()
        );
        notificationService.notifyUser(
                userId,
                NotificationType.CARD_EXCHANGED,
                "명함 교환 완료",
                "새 명함이 도착했습니다.",
                "EXCHANGE:" + partnerCard.getCardId()
        );

        return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString());

    }
    /**
     * EX-02 오픈 그룹 세션 생성
     *
     * <p>호스트가 공유할 명함 1장을 기준으로 오픈 그룹 세션을 생성한다.</p>
     * */
    @Transactional
    public ExchangeGroupSessionCreateResponse createGroupSession(long hostUserId, ExchangeGroupSessionCreateRequest req){
        if(req.hostCardId() == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION, "hostCardId", "required");
        }

        //호스트 카드 소유 확인
        Card hostCard = cardRepository.findByCardIdAndOwner_UserId(req.hostCardId(),hostUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "hostCardId", "not_found"));

        //TTL 결정
        Duration ttl = DEFAULT_GROUP_TTL;
        if(req.durationMinutes() != null){
            int minutes = req.durationMinutes();
            if(minutes <= 0 || minutes > MAX_GROUP_TTL.toMinutes()){
                throw new ApiException(ErrorCode.ERR_VALIDATION, "durationMinutes", "invalid");
            }
            ttl = Duration.ofMinutes(minutes);
        }

        String code = generateUniqueGroupCode(ttl);

        String sessionId = "exg_"+randomBase62(12);
        Instant expiresAt = Instant.now().plus(ttl);

        ExchangeGroupSession session = ExchangeGroupSession.builder()
                .sessionId(sessionId)
                .hostUserId(hostUserId)
                .hostCardId(req.hostCardId())
                .expiresAt(expiresAt)
                .status(ExchangeGroupSessionStatus.ACTIVE)
                .codeHash(hashOneTimeCode(code))
                .build();

        saveWithTtl(GROUP_SESSION_KEY_PREFIX + sessionId, writeJson(session), ttl);

        ExchangeGroupCodeIndex index = new ExchangeGroupCodeIndex(sessionId);
        saveWithTtl(GROUP_CODE_KEY_PREFIX + code, writeJson(index), ttl);

        return new ExchangeGroupSessionCreateResponse(
                sessionId,
                expiresAt.toString(),
                code
        );
    }
    /**
     * EX-03 코드로 확정 (참여자 전용)
     * */
    @Transactional
    public ExchangeGroupConfirmResponse confirmGroupByCode(
            long participantUserId, ExchangeGroupConfirmRequest req
    ){
        if(req.code() == null || req.code().isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION, "code", "required");
        }

        String codeKey = GROUP_CODE_KEY_PREFIX + req.code().trim();
        String rawIndex = redisTemplate.opsForValue().get(codeKey);
        if(rawIndex == null){
            throw new ApiException(ErrorCode.ERR_NOT_FOUND, "code", "invalid");
        }

        ExchangeGroupCodeIndex index = readJson(rawIndex,ExchangeGroupCodeIndex.class);

        ExchangeGroupSession session = loadGroupSession(index.sessionId());
        if(session == null){
            throw new ApiException(ErrorCode.ERR_NOT_FOUND, "session", "not_found");
        }
        if(Instant.now().isAfter(session.getExpiresAt())){
            throw new ApiException(ErrorCode.ERR_CONFLICT, "session", "expired");
        }
        if(session.getStatus() != ExchangeGroupSessionStatus.ACTIVE){
            throw new ApiException(ErrorCode.ERR_CONFLICT, "session", "not_active");
        }
        if(!Objects.equals(participantUserId,session.getHostUserId())){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN, "participantUserId", "host_not_allowed");
        }

        String inputHash = hashOneTimeCode(req.code().trim());
        if(!Objects.equals(inputHash,session.getCodeHash())){
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "code", "mismatch");
        }
        if(!session.getConfirmedUserIds().contains(participantUserId) && session.getConfirmedUserIds().size() >= MAX_GROUP_PARTICIPANTS){
            throw new ApiException(ErrorCode.ERR_CONFLICT, "participants", "limit_reached");
        }

        //이미 확정인 경우
        if(session.getConfirmedUserIds().contains(participantUserId)){
            return new ExchangeGroupConfirmResponse(
                    session.getSessionId(),
                    session.getStatus().name(),
                    Instant.now().toString(),
                    session.getHostCardId()
            );
        }

        // 이미 교환된 경우
        boolean alreadyLinked = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(participantUserId, session.getHostCardId())
                .isPresent();
        if (alreadyLinked) {
            return new ExchangeGroupConfirmResponse(
                    session.getSessionId(),
                    "CONFIRMED",
                    Instant.now().toString(),
                    session.getHostCardId()
            );
        }

        User participant = userRepository.findById(participantUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "participantUserId", "not_found"));
        Card hostCard = cardRepository.findById(session.getHostCardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "hostCardId", "not_found"));

        // 관계 생성: 참여자 -> 호스트 명함 (호스트는 명함 안 받음)
        upsertRelation(participant, hostCard);
        markWalletUpdated(participant, hostCard.getCardId());

        session.getConfirmedUserIds().add(participantUserId);

        saveGroupSession(session);

        // 호스트 진행 알림
        notifyHostProgress(session);

        return new ExchangeGroupConfirmResponse(
                session.getSessionId(),
                session.getStatus().name(),
                Instant.now().toString(),
                session.getHostCardId()
        );
    }


    /* 내부 사용 메서드 */

    /**
     * 레디스에서 그룹세션 로드
     * */
    private ExchangeGroupSession loadGroupSession(String sessionId) {
        String raw = redisTemplate.opsForValue().get(GROUP_SESSION_KEY_PREFIX + sessionId);
        if (raw == null) return null;
        return readJson(raw, ExchangeGroupSession.class);
    }

    /**
     * 레디스에 그룹세션 저장
     * */
    private void saveGroupSession(ExchangeGroupSession session) {
        Duration ttl = remainingTtl(session.getExpiresAt());
        saveWithTtl(GROUP_SESSION_KEY_PREFIX + session.getSessionId(), writeJson(session), ttl);
    }

    /**
     * 전역 코드 유니크 생성 (Base62 6자리)
     * */
    private String generateUniqueGroupCode(Duration ttl) {
        while (true) {
            String code = randomBase62(6);
            String key = GROUP_CODE_KEY_PREFIX + code;
            Boolean ok = redisTemplate.opsForValue().setIfAbsent(key, "", ttl);
            if (Boolean.TRUE.equals(ok)) {
                return code;
            }
        }
    }

    /**
     * host한테 알림보내기
     * */
    private void notifyHostProgress(ExchangeGroupSession session) {
        int confirmed = session.getConfirmedUserIds().size();

        notificationService.notifyUser(
                session.getHostUserId(),
                NotificationType.CARD_EXCHANGED,
                "그룹 교환 진행",
                "현재 " + confirmed + "명 완료",
                "EXCHANGE_GROUP_PROGRESS:" + session.getSessionId()
        );
    }

    /**
     * Base62 문자열 랜덤 생성
     */
    private String randomBase62(int len) {
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(len);
        for (int i = 0; i < len; i++) {
            sb.append(BASE62.charAt(random.nextInt(BASE62.length())));
        }
        return sb.toString();
    }

    /**
     * Redis에 TTL 포함 저장
     */
    private void saveWithTtl(String key, String value, Duration ttl) {
        redisTemplate.opsForValue().set(key, value, ttl);
    }

    /**
     * JSON 직렬화
     */
    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "exchange", "serialize_failed");
        }
    }

    /**
     * JSON 역직렬화
     */
    private <T> T readJson(String raw, Class<T> type) {
        try {
            return objectMapper.readValue(raw, type);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "exchange", "deserialize_failed");
        }
    }

    /**
     * Instant 기준 TTL 계산
     */
    private Duration remainingTtl(Instant expiresAt) {
        long seconds = Duration.between(Instant.now(), expiresAt).getSeconds();
        return Duration.ofSeconds(Math.max(1, seconds));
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
