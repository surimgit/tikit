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
import com.tikit.backend.domain.ai.AIServiceClient;
import com.tikit.backend.domain.ai.AIIndexRequest;
import com.tikit.backend.common.infra.weather.WeatherService;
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
    private final AIServiceClient aiServiceClient;
    private final WeatherService weatherService;

    /**
     * 교환 요청 즉시 확정 처리.
     *
     * <p>이미 교환된 관계면 재요청으로 간주하고 200/CONFIRMED를 반환한다.
     * (idempotent 처리 - 단, 정보 갱신 및 인덱싱은 수행)</p>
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

        // [New] 위치/날씨 정보 추출 로직 (1:1 교환 시 인덱싱을 위해)
        String placeName = req.placeName();
        String placeAddr = req.placeAddr();
        String kakaoPlaceId = req.kakaoPlaceId();
        
        BigDecimal lat = req.lat() != null ? BigDecimal.valueOf(req.lat()) : null;
        BigDecimal lng = req.lng() != null ? BigDecimal.valueOf(req.lng()) : null;

        // 좌표 없이 주소만 왔다면 지오코딩 시도
        if ((lat == null || lng == null) && placeAddr != null && !placeAddr.isBlank()) {
            WeatherService.GeoPoint geo = weatherService.getGeoLocation(placeAddr);
            if (geo != null) {
                lat = geo.lat();
                lng = geo.lng();
            }
        }

        String weather = req.weather();
        Double temp = req.temp();

        // 날씨 정보가 없다면 조회 시도
        if ((weather == null || weather.isBlank()) && lat != null && lng != null) {
            WeatherService.WeatherInfo info = weatherService.getWeather(lat, lng);
            if (info != null) {
                weather = info.description();
                temp = info.temperature();
            }
        }

        // 4) 이미 연결된 관계면 409 -> 재요청으로 간주하고 업데이트 수행 및 인덱싱 트리거
        Optional<Relation> existingRelA = relationRepository.findByOwner_UserIdAndTargetCard_CardId(userId, partnerCard.getCardId());
        Optional<Relation> existingRelB = relationRepository.findByOwner_UserIdAndTargetCard_CardId(req.partnerUserId(), myCard.getCardId());

        if (existingRelA.isPresent() || existingRelB.isPresent()) {
            User userA = userRepository.findById(userId).orElseThrow();
            User userB = userRepository.findById(req.partnerUserId()).orElseThrow();
            
            // 기존 관계 업데이트 및 인덱싱 트리거
            if (existingRelA.isPresent()) {
                Relation updated = upsertRelation(userA, partnerCard, placeName, lat, lng, placeAddr, kakaoPlaceId, weather, temp);
                triggerAIIndexing(updated);
            }
            if (existingRelB.isPresent()) {
                Relation updated = upsertRelation(userB, myCard, placeName, lat, lng, placeAddr, kakaoPlaceId, weather, temp);
                triggerAIIndexing(updated);
            }

            // 본인 알림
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
        User userB = userRepository.findById(req.partnerUserId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "partnerUserId", "not_found"));

        // [New] 확장된 upsertRelation 사용
        Relation relA = upsertRelation(userA, partnerCard, placeName, lat, lng, placeAddr, kakaoPlaceId, weather, temp);
        Relation relB = upsertRelation(userB, myCard, placeName, lat, lng, placeAddr, kakaoPlaceId, weather, temp);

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
        
        // [New] AI 인덱싱 Trigger
        triggerAIIndexing(relA);
        triggerAIIndexing(relB);

        return new ExchangeSessionCreateResponse("CONFIRMED", Instant.now().toString(), null, null);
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

        // [New] 위치 & 날씨 정보 처리 (Host 기준 1회 수행)
        String placeName = req.placeName();
        String placeAddr = req.placeAddr();
        
        BigDecimal lat = req.lat() != null ? BigDecimal.valueOf(req.lat()) : null;
        BigDecimal lng = req.lng() != null ? BigDecimal.valueOf(req.lng()) : null;

        // 좌표 없이 주소만 왔다면 지오코딩 시도
        if ((lat == null || lng == null) && placeAddr != null && !placeAddr.isBlank()) {
            WeatherService.GeoPoint geo = weatherService.getGeoLocation(placeAddr);
            if (geo != null) {
                lat = geo.lat();
                lng = geo.lng();
            }
        }

        // 날씨 정보 조회
        String weather = null;
        Double temp = null;
        if (lat != null && lng != null) {
            WeatherService.WeatherInfo info = weatherService.getWeather(lat, lng);
            if (info != null) {
                weather = info.description();
                temp = info.temperature();
            }
        }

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
                // 위치 정보 저장
                .placeName(placeName)
                .placeAddr(placeAddr)
                .lat(lat != null ? lat.doubleValue() : null)
                .lng(lng != null ? lng.doubleValue() : null)
                .weather(weather)
                .temp(temp)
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
        if(Objects.equals(participantUserId,session.getHostUserId())){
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
        // [New] 세션에 저장된 위치/날씨 정보를 사용하여 관계 생성 및 인덱싱 트리거
        BigDecimal lat = session.getLat() != null ? BigDecimal.valueOf(session.getLat()) : null;
        BigDecimal lng = session.getLng() != null ? BigDecimal.valueOf(session.getLng()) : null;

        Relation relation = upsertRelation(
                participant, 
                hostCard, 
                session.getPlaceName(), 
                lat, 
                lng, 
                session.getPlaceAddr(), 
                null, // kakaoPlaceId
                session.getWeather(), 
                session.getTemp()
        );

        // AI 인덱싱 Trigger
        triggerAIIndexing(relation);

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

    /**
     * AI 서비스에 인덱싱 요청을 비동기로 전송.
     * <p>
     * 1:1 교환(createSession) 시에만 호출되며,
     * 상대방의 카드 정보와 교환 당시의 상황(Relation) 정보를 모두 포함하여 인덱싱한다.
     * </p>
     */
    private void triggerAIIndexing(Relation relation) {
        if (relation == null || relation.getTargetCard() == null)
            return;

        try {
            Card card = relation.getTargetCard();
            User owner = relation.getOwner();
            
            String dateStr = relation.getMeetAt() != null
                    ? relation.getMeetAt().format(DateTimeFormatter.ofPattern("yyyy년 MM월 dd일"))
                    : LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy년 MM월 dd일"));

            // 1. Content 구성: 검색에 걸릴만한 모든 텍스트 정보를 통합 (AI 벡터 검색용)
            // 상대방 카드 정보 + 교환 정보(장소, 메모, 태그 등)
            StringBuilder contentBuilder = new StringBuilder();
            
            // [Card Info]
            if (card.getNickname() != null) contentBuilder.append(card.getNickname()).append(" ");
            if (card.getOrganization() != null) contentBuilder.append(card.getOrganization()).append(" ");
            if (card.getPosition() != null) contentBuilder.append(card.getPosition()).append(" ");
            if (card.getIntroduction() != null) contentBuilder.append(card.getIntroduction()).append(" ");
            if (card.getCardEmail() != null) contentBuilder.append(card.getCardEmail()).append(" ");
            if (card.getAddress() != null) contentBuilder.append(card.getAddress()).append(" ");
            
            // [Relation Info]
            if (relation.getMemo() != null) contentBuilder.append(relation.getMemo()).append(" ");
            if (relation.getTags() != null) contentBuilder.append(relation.getTags()).append(" ");
            if (relation.getMeetPlaceName() != null) contentBuilder.append(relation.getMeetPlaceName()).append(" ");
            if (relation.getMeetPlaceAddr() != null) contentBuilder.append(relation.getMeetPlaceAddr()).append(" ");
            if (relation.getMeetWeather() != null) contentBuilder.append(relation.getMeetWeather()).append(" ");
            
            String content = contentBuilder.toString().trim();
            
            // 2. 중요 메타데이터 결정
            String locationName = "장소 미상";
            if (relation.getMeetPlaceName() != null && !relation.getMeetPlaceName().isBlank()) {
                locationName = relation.getMeetPlaceName();
            } else if (relation.getMeetPlaceAddr() != null && !relation.getMeetPlaceAddr().isBlank()) {
                locationName = relation.getMeetPlaceAddr();
            }

            String fullWeather = "";
            if (relation.getMeetWeather() != null) {
                fullWeather = relation.getMeetWeather();
                if (relation.getMeetTemp() != null) {
                    fullWeather += ", " + relation.getMeetTemp() + "°C";
                }
            }

            // 3. 요청 생성
            AIIndexRequest request = AIIndexRequest.builder()
                    .user_id(owner.getUserId())
                    .card_id(card.getCardId())
                    .version(1)
                    .name(card.getNickname())
                    .company(card.getOrganization())
                    .content(content) // 통합된 검색용 텍스트
                    .location_name(locationName)
                    .exchange_date(dateStr)
                    .memo(relation.getMemo())
                    .tags(relation.getTags())
                    .weather(fullWeather)
                    .build();

            aiServiceClient.indexCardAsync(request);
        } catch (Exception e) {
            System.err.println("AI indexing failed: " + e.getMessage());
        }
    }

    /**
     * 관계(Relation)를 생성하거나 업데이트함 (Extended).
     * 1:1 교환 시 위치, 날씨 등의 정보를 함께 저장.
     */
    private Relation upsertRelation(User owner, Card targetCard, String placeName, BigDecimal lat, BigDecimal lng,
            String placeAddr, String kakaoPlaceId, String weather, Double temp) {
        return relationRepository.findByOwner_UserIdAndTargetCard_CardId(
                owner.getUserId(), targetCard.getCardId()).map(existing -> {
                    existing.markLinked();
                    existing.updateMeetingContext(LocalDateTime.now(), placeName, lat, lng, placeAddr, kakaoPlaceId,
                            weather, temp);
                    return relationRepository.save(existing);
                }).orElseGet(() -> {
                    Relation rel = Relation.builder()
                            .owner(owner)
                            .targetCard(targetCard)
                            .status(RelationStatus.LINKED)
                            .meetAt(LocalDateTime.now())
                            .meetPlaceName(placeName)
                            .meetLat(lat)
                            .meetLng(lng)
                            .meetPlaceAddr(placeAddr)
                            .meetKakaoPlaceId(kakaoPlaceId)
                            .meetWeather(weather)
                            .meetTemp(temp)
                            .build();
                    return relationRepository.save(rel);
                });
    }

}
