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
import com.tikit.backend.global.infra.ai.AIIndexRequest;
import com.tikit.backend.global.infra.ai.AIServiceClient;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * Redis 기반 교환 세션 서비스
 * */
@Service
@RequiredArgsConstructor
public class ExchangeService {

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final UserRepository userRepository;
    private final CardRepository cardRepository;
    private final RelationRepository relationRepository;
    private final WalletSyncStateRepository walletSyncStateRepository;
    private final NotificationService notificationService;
    private final AIServiceClient aiServiceClient;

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
        User partnerUser = userRepository.findById(req.partnerUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerUserId", "not_found"));

        // 3) myCardId 소유 확인
        Card myCard = cardRepository.findByCardIdAndOwner_UserId(req.myCardId(), userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "myCardId", "not_found"));

        // 공통: 만남 정보 추출 (위치, 장소)
        BigDecimal lat = req.lat() != null ? BigDecimal.valueOf(req.lat()) : null;
        BigDecimal lng = req.lng() != null ? BigDecimal.valueOf(req.lng()) : null;
        String place = req.placeName();

        // 4) 이미 연결된 관계면 409 -> 200 OK (Confimred)
        if (relationRepository.findByOwner_UserIdAndTargetCard_CardId(userId,
                partnerCard.getCardId()).isPresent()) {

            // 기존 관계가 이미 있어도, 만난 장소/시간 정보를 갱신하고 싶다면 여기서도 업데이트 로직 필요 가능.
            // 하지만 현재 정책: 이미 연결된 사이면 알림만 보내고 종료.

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
            return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString(), null, null);
        }

        // 5) 관계 연결 + sync 업데이트 (양방향)
        User userA = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "userId", "not_found"));
        
        // Relation 생성 시 위치 정보 함께 저장
        Relation relA = upsertRelation(userA, partnerCard, place, lat, lng);
        Relation relB = upsertRelation(partnerUser, myCard, place, lat, lng);

        markWalletUpdated(userA, partnerCard.getCardId());
        markWalletUpdated(partnerUser, myCard.getCardId());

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

        // 7) AI 인덱싱 (비동기) - 중요: 교환 사실을 '검색'할 수 있게 만듦
        triggerAIIndexing(relA);
        triggerAIIndexing(relB);

        return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString(), null, null);
    }
    
    /**
     * 코드 교환을 위한 대기 세션 생성 (PENDING)
     */
    @Transactional
    public ExchangeSessionCreateResponse createPendingSession(long userId, ExchangeSessionCreateRequest req) {
        // 1~3 검증 로직은 createSession과 동일 (중복 제거를 위해 리팩토링하면 좋으나 일단 구현)
        if (req.partnerUserId() == null || req.myCardId() == null || req.partnerCardId() == null) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "param", "required");
        }
        if (req.partnerUserId().equals(userId)) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "partnerUserId", "self");
        }
        
        Card partnerCard = cardRepository.findById(req.partnerCardId())
            .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerCardId", "not_found"));
        if (!Objects.equals(partnerCard.getOwner().getUserId(), req.partnerUserId())) {
             throw new ApiException(ErrorCode.ERR_FORBIDDEN, "partnerCardId", "not_owner");
        }
        userRepository.findById(req.partnerUserId())
            .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerUserId", "not_found"));
        cardRepository.findByCardIdAndOwner_UserId(req.myCardId(), userId)
            .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "myCardId", "not_found"));
            
        // 이미 관계가 있다면? PIN 코드를 원한다는 건 굳이 다시 인증하고 싶다는 뜻일 수도 있으나,
        // 보통은 그냥 CONFIRMED 리턴. 하지만 세션을 만들어달라 했으니 PENDING으로 진행.
        
        String sessionId = UUID.randomUUID().toString();
        
        // 6자리 코드 생성 (나의 코드, 상대의 코드)
        String myCode = generateOneTimeCode();
        String partnerCode = generateOneTimeCode();
        
        Map<Long, String> codeHashes = new HashMap<>();
        codeHashes.put(userId, hashOneTimeCode(myCode));
        codeHashes.put(req.partnerUserId(), hashOneTimeCode(partnerCode));
        
        Set<Long> confirmedUserIds = new HashSet<>(); 
        // 생성자는 이미 의사를 밝혔으므로 confirmed에 넣을 수도 있지만,
        // PIN 코드 방식은 "서로 코드를 입력해야" 완료되므로 아직 confirmed 아님.
        
        ExchangeSession session = ExchangeSession.builder()
                .sessionId(sessionId)
                .creatorUserId(userId)
                .partnerUserId(req.partnerUserId())
                .creatorCardId(req.myCardId())
                .partnerCardId(req.partnerCardId())
                .status(ExchangeSessionStatus.PENDING)
                .expiresAt(Instant.now().plus(Duration.ofMinutes(10)))
                .codeHashes(codeHashes) // 해시만 저장
                .confirmedUserIds(confirmedUserIds)
                .meetAt(LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                .meetPlaceName(req.placeName())
                .meetLat(req.lat() != null ? String.valueOf(req.lat()) : null)
                .meetLng(req.lng() != null ? String.valueOf(req.lng()) : null)
                .build();
                
        saveSession(session, Duration.ofMinutes(10));
        
        // 내 코드를 반환해서 화면에 보여줌
        return new ExchangeSessionCreateResponse("PENDING", null, sessionId, myCode);
    }


    /**
     * AI 서비스에 인덱싱 요청을 비동기로 전송.
     * 이 작업이 실패해도 교환 자체는 성공 처리되어야 하므로 예외를 잡아서 넘김.
     */
    private void triggerAIIndexing(Relation relation) {
        if (relation == null || relation.getTargetCard() == null) return;
        
        try {
            Card card = relation.getTargetCard();
            String dateStr = relation.getMeetAt() != null 
                    ? relation.getMeetAt().format(DateTimeFormatter.ofPattern("yyyy년 MM월 dd일")) 
                    : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy년 MM월 dd일"));
            
            AIIndexRequest request = AIIndexRequest.builder()
                    .user_id(relation.getOwner().getUserId())
                    .card_id(card.getCardId())
                    .version(1) 
                    .name(card.getNickname())
                    .company(card.getOrganization())
                    .location_name(relation.getMeetPlaceName() != null ? relation.getMeetPlaceName() : "장소 미상")
                    .exchange_date(dateStr)
                    .memo(relation.getMemo())
                    .tags(relation.getTags())
                    .build();

            aiServiceClient.indexCardAsync(request);
        } catch(Exception e) {
            // AI 서버 장애 등이 메인 비즈니스 로직에 영향을 주지 않도록 로깅만 함
            System.err.println("AI indexing failed: " + e.getMessage());
        }
    }

    /**
     * 관계(Relation)를 생성하거나 업데이트함.
     * 이번 변경의 핵심: 만난 장소(placeName)와 좌표(lat, lng)를 관계 엔티티에 저장함.
     */
    private Relation upsertRelation(User owner, Card targetCard, String placeName, BigDecimal lat, BigDecimal lng) {
        return relationRepository.findByOwner_UserIdAndTargetCard_CardId(
                owner.getUserId(), targetCard.getCardId()
        ).map(existing -> {
            existing.markLinked();
            // 기존 관계가 있더라도 만남 정보(장소/시간)를 최신으로 업데이트
            existing.updateMeetingContext(LocalDateTime.now(), placeName, lat, lng);
            return relationRepository.save(existing);
        }).orElseGet(() -> {
            Relation rel = Relation.builder()
                    .owner(owner)
                    .targetCard(targetCard)
                    .status(RelationStatus.LINKED)
                    // 새로 만난 경우, 현재 시간과 장소 정보를 기록
                    .meetAt(LocalDateTime.now())
                    .meetPlaceName(placeName)
                    .meetLat(lat)
                    .meetLng(lng)
                    .build();
            return relationRepository.save(rel);
        });
    }

    /**
     * 기존 코드 호환성 유지용 메소드 (사용처가 남아있을 수 있어 남겨둠)
     */
    private void upsertRelation(User owner, Card targetCard) {
        upsertRelation(owner, targetCard, null, null, null);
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

        // 세션에 저장된 만남 정보 복원
        String place = session.getMeetPlaceName();
        BigDecimal lat = session.getMeetLat() != null ? new BigDecimal(session.getMeetLat()) : null;
        BigDecimal lng = session.getMeetLng() != null ? new BigDecimal(session.getMeetLng()) : null;

        Relation relA = upsertRelation(userA, cardB, place, lat, lng);
        Relation relB = upsertRelation(userB, cardA, place, lat, lng);

        markWalletUpdated(userA, cardB.getCardId());
        markWalletUpdated(userB, cardA.getCardId());

        // AI 인덱싱 (Group/PIN 모드에서도 동작하도록 추가)
        triggerAIIndexing(relA);
        triggerAIIndexing(relB);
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
