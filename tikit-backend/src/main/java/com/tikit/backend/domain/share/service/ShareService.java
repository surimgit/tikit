package com.tikit.backend.domain.share.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.notification.entity.NotificationType;
import com.tikit.backend.domain.notification.service.NotificationService;
import com.tikit.backend.domain.share.dto.*;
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

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class ShareService {

    private static final Duration SHARE_CODE_TTL = Duration.ofMinutes(20);
    private static final Duration REQUEST_TTL = Duration.ofDays(3);

    private static final String SHARE_CODE_KEY_PREFIX = "share:code:";
    private static final String SHARE_REQUEST_KEY_PREFIX = "share:req:";
    private static final String SHARE_CODE_INDEX_PREFIX = "share:code:index:";
    private static final String SHARE_REQUEST_INDEX_PREFIX = "share:req:index:";

    private static final Duration NEW_CARD_REQUEST_TTL = Duration.ofDays(7);
    private static final Duration NEW_CARD_REJECT_TTL = Duration.ofDays(3);

    private static final String NEW_CARD_REQ_KEY_PREFIX = "share:newcard:req:";
    private static final String NEW_CARD_REQ_INDEX_PREFIX = "share:newcard:req:index:";
    private static final String NEW_CARD_REJECT_PREFIX = "share:newcard:reject:";

    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;
    private final CardRepository cardRepository;
    private final UserRepository userRepository;
    private final WalletSyncStateRepository walletSyncStateRepository;
    private final RelationRepository relationRepository;
    private final NotificationService notificationService;

    /**
     * 단체 공유 코드 생성
     * */
    @Transactional(readOnly = true)
    public ShareCodeResponse createShareCode(long userId, Long myCardId){
        if(myCardId == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"myCardId","required");
        }

        Card myCard = cardRepository.findByCardIdAndOwner_UserId(myCardId,userId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND,"myCardId","not_found"));

        int shareCode = generateUniqueShareCode();

        String codeKey = SHARE_CODE_KEY_PREFIX + shareCode;
        String codeIndexKey = SHARE_CODE_INDEX_PREFIX + userId + ":" + myCardId;

        //이전 codeKey 제거
        String oldCodeKey = redisTemplate.opsForValue().get(codeIndexKey);
        if(oldCodeKey != null && !oldCodeKey.isBlank()){
            redisTemplate.delete(oldCodeKey);
        }

        redisTemplate.delete(codeIndexKey);

        ShareCodePayload payload = new ShareCodePayload(
                myCard.getCardId(),
                userId,
                Instant.now().plus(SHARE_CODE_TTL)
        );

        saveWithTtl(codeKey, writeJson(payload), SHARE_CODE_TTL);
        saveWithTtl(codeIndexKey, codeKey, SHARE_CODE_TTL);

        return new ShareCodeResponse(shareCode, myCard.getCardId(), payload.expiresAt().toString());
    }
    /**
     * 공유 코드로 명함 받기(요청 생성)
     * */
    @Transactional
    public ShareRequestResponse redeemShareCode(long userId, int shareCode){
        if(shareCode <= 0){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"shareCode","required");
        }

        String codeKey = SHARE_CODE_KEY_PREFIX + shareCode;
        String raw = redisTemplate.opsForValue().get(codeKey);

        if(raw == null){
            throw new ApiException(ErrorCode.ERR_NOT_FOUND,"shareCode","not_found");
        }

        ShareCodePayload payload = readJson(raw, ShareCodePayload.class);
        Long ownerId = payload.ownerUserId();
        Long ownerCardId = payload.myCardId();

        if(ownerId== null || ownerCardId == null){
            throw new ApiException(ErrorCode.ERR_INTERNAL,"shareCode","invalid_payload");
        }
        if(Objects.equals(ownerId,userId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"shareCode","self_not_allowed");
        }

        // 중복 요청 키 체크
        String reqIndexKey = SHARE_REQUEST_INDEX_PREFIX + ownerId + ":" + ownerCardId+ ":" +userId;
        String existingReqId = redisTemplate.opsForValue().get(reqIndexKey);
        if(existingReqId != null && !existingReqId.isBlank()){
            throw new ApiException(ErrorCode.ERR_CONFLICT,"shareRequest","already_pending");
        }

        //이미 연결된 관계 체크
        boolean alreadyLinked = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(userId,ownerCardId)
                .isPresent();
        if(alreadyLinked){
            throw new ApiException(ErrorCode.ERR_CONFLICT,"relation","already_linked");
        }

        String requestId = generateUniqueRequestId();

        ShareRequestPayload reqPayload = new ShareRequestPayload(
                requestId,
                ownerId,
                ownerCardId,
                userId,
                Instant.now(),
                Instant.now().plus(REQUEST_TTL),
                "PENDING"
        );

        saveWithTtl(SHARE_REQUEST_KEY_PREFIX + requestId,writeJson(reqPayload),REQUEST_TTL);
        saveWithTtl(reqIndexKey, requestId, REQUEST_TTL);

        notificationService.notifyUser(
                ownerId,
                NotificationType.CARD_SHARE_REQUEST,
                "명함 수신 요청",
                "새로운 명함 수신 요청이 도착했습니다.",
                "SHARE_REQUEST:"+requestId
        );
        return new ShareRequestResponse(requestId,"PENDING");
    }
    /**
     * 신규 명함 수신 수락/거절
     * */
    @Transactional
    public ShareDecisionResponse decideRequest(long userId,String requestId, String decision){
        if(userId <= 0) {
            throw new ApiException(ErrorCode.ERR_VALIDATION,"userId","required");
        }
        if(requestId == null || requestId.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"requestId","required(decideRequest)");
        }
        if(decision == null || decision.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"decision","required(decideRequest)");
        }

        String key = SHARE_REQUEST_KEY_PREFIX + requestId;
        String raw = redisTemplate.opsForValue().get(key);

        if (raw == null) throw new ApiException(ErrorCode.ERR_NOT_FOUND, "requestId", "not_found(decideRequest)");

        ShareRequestPayload req = readJson(raw, ShareRequestPayload.class);
        if(!Objects.equals(req.ownerUserId(),userId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"requestId","self_not_allowed");
        }
        //이미 처리 완료면 처리못하게 에러
        if(!"PENDING".equals(req.status())){
            throw new ApiException(ErrorCode.ERR_CONFLICT,"request","already_processed");
        }
        //거절 처리 되어 있으면 거절되었다고 알림보내고 퇴각
        if("REJECT".equalsIgnoreCase(decision)){
            ShareRequestPayload rejected = req.withStatus("REJECTED");
            saveWithTtl(key, writeJson(rejected), REQUEST_TTL);

            notificationService.notifyUser(
                    req.requesterUserId(),
                    NotificationType.CARD_SHARE_REJECTED,
                    "명함 수신 거절",
                    "명함 수신 요청이 거절되었습니다.",
                    "SHARE_REQUEST:"+requestId
            );
            return ShareDecisionResponse.rejected(requestId);
        }
        //로직상 status가 ACCEPT아니면 값이 깨진 것 에러처리로 빼줌
        if(!"ACCEPT".equalsIgnoreCase(decision)){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"decision", "invalid");
        }
        //ACCEPT 상태 처리 시작
        User requester = userRepository.findById(req.requesterUserId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"requester","not_found"));

        Card ownerCard = cardRepository.findById(req.ownerCardId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"ownerCardId","not_found"));

        upsertRelation(requester,ownerCard);

        long updateId = markWalletUpdated(requester,ownerCard.getCardId());

        //accepted 상태 가지고 저장하기
        ShareRequestPayload accepted = req.withStatus("ACCEPTED");
        saveWithTtl(key, writeJson(accepted), REQUEST_TTL);

        notificationService.notifyUser(
                req.requesterUserId(),
                NotificationType.CARD_SHARE_ACCEPTED,
                "명함 수신 수락",
                "명함 수신 요청이 수락되었습니다.",
                "SHARE_REQUEST:"+requestId
        );
        return ShareDecisionResponse.accepted(requestId,updateId);
    }

    /**
     * 새 명함 공유 요청 생성
     *
     * <p>baseCardId를 기준으로 연결된 사용자(owner)에게 newCardId 공유 요청을 만든다.</p>
     * <p>중복 요청은 7일 내 요청이 있으면 스킵하며, 거절 쿨다운은 3일이다. 거절 쿨타임 동안은 요청 거절됨</p>
     *
     * @param requesterUserId 요청자 사용자 ID
     * @param baseCardId 기준 카드 ID
     * @param newCardId 새 카드 ID
     * @return 요청 생성/스킵 결과
     */
    @Transactional
    public NewCardShareCreateResult createNewCardShareRequests(
            long requesterUserId, Long baseCardId, Long newCardId
    ){
        if(baseCardId == null || newCardId == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"CardId","required");
        }

        //baseCardId 소유 검증
        cardRepository.findByCardIdAndOwner_UserId(baseCardId, requesterUserId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND, "baseCardId", "not_found"));

        //새 카드 소유 검증
        cardRepository.findByCardIdAndOwner_UserId(newCardId,requesterUserId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND,"newCardId","not_found"));

        //기존 카드 존재 확인
        cardRepository.findById(baseCardId)
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"baseCardId","not_found"));

        //키드에 link되어있는 사람들만 조회
        List<Relation> relations = relationRepository.findByTargetCard_CardIdAndStatus(baseCardId,RelationStatus.LINKED);

        int requestCount = 0;
        int skippedCount = 0;

        for(Relation r : relations){
            Long targetUserId = r.getOwner().getUserId();

            //자기 자신은 제외
            if(targetUserId.equals(requesterUserId)){
                skippedCount++;
                continue;
            }

            // 대상이 이미 newCardId를 보유한 경우 스킵
            boolean alreadyHasNewCard = relationRepository
                    .findByOwner_UserIdAndTargetCard_CardId(targetUserId, newCardId)
                    .isPresent();
            if (alreadyHasNewCard) {
                skippedCount++;
                continue;
            }

            //최근 7일 내 동일 요청 중복 체크
            String indexKey = NEW_CARD_REQ_INDEX_PREFIX + targetUserId + ":" + baseCardId + ":" + newCardId;
            String existing = redisTemplate.opsForValue().get(indexKey);
            if(existing != null && !existing.isBlank()){
                skippedCount++;
                continue;
            }

            //최근 3일 거절 쿨다운 체크
            String rejectKey = NEW_CARD_REJECT_PREFIX + targetUserId + ":" + baseCardId + ":" + newCardId;
            if(redisTemplate.hasKey(rejectKey)){
                skippedCount++;
                continue;
            }

            String requestId = generateUniqueNewCardRequestId();

            NewCardShareRequestPayload payload = new NewCardShareRequestPayload(
                    requestId,
                    baseCardId,
                    newCardId,
                    requesterUserId,
                    targetUserId,
                    Instant.now(),
                    Instant.now().plus(NEW_CARD_REQUEST_TTL),
                    "PENDING"
            );

            saveWithTtl(NEW_CARD_REQ_KEY_PREFIX + requestId, writeJson(payload), NEW_CARD_REQUEST_TTL);
            saveWithTtl(indexKey,requestId,NEW_CARD_REQUEST_TTL);

            //알림 발송
            notificationService.notifyUser(
                    targetUserId,
                    NotificationType.CARD_SHARE_REQUEST,
                    "새 명함 공유 요청",
                    "새로 만든 명함을 공유할지 요청이 도착했습니다.",
                    "SHARE_REQUEST:"+requestId
            );
            requestCount++;
        }
        return new NewCardShareCreateResult(requestCount,skippedCount);
    }

    /**
     * 새 명함 공유 요청 수락/거절
     *
     * <p>ACCEPT 시 관계를 생성하고 wallet_sync_state를 갱신한다.</p>
     *
     * @param userId 결정 사용자 ID
     * @param requestId 요청 ID
     * @param decision ACCEPT/REJECT
     * @return 결정 결과
     */
    @Transactional
    public NewCardShareDecisionResponse decideNewCardShareRequests(
        long userId, String requestId, String decision
    ){
        if(requestId == null || requestId.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"requestId","required(decideNewCardShare)");
        }
        if(decision == null || decision.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"decision","required(decideNewCardShare)");
        }

        String key = NEW_CARD_REQ_KEY_PREFIX + requestId;
        String raw = redisTemplate.opsForValue().get(key);
        if(raw == null){
            throw new ApiException(ErrorCode.ERR_NOT_FOUND,"requestId","not_found(decideNewCardShare)");
        }

        NewCardShareRequestPayload req = readJson(raw,NewCardShareRequestPayload.class);

        if(!Objects.equals(req.targetUserId(), userId)){
            throw new ApiException(ErrorCode.ERR_FORBIDDEN,"requestId","not_owner");
        }

        if(!"PENDING".equals(req.status())){
            throw new ApiException(ErrorCode.ERR_CONFLICT,"request","already_processed");
        }

        //거절
        if("REJECT".equalsIgnoreCase(decision)){
            NewCardShareRequestPayload rejected = req.withStatus("REJECTED");
            saveWithTtl(key, writeJson(rejected), NEW_CARD_REQUEST_TTL);

            //거절 쿨다운 설정(3일)
            String rejectKey = NEW_CARD_REJECT_PREFIX + userId+":"+req.baseCardId()+":"+req.newCardId();
            saveWithTtl(rejectKey,"1",NEW_CARD_REJECT_TTL);

            notificationService.notifyUser(
                    req.requesterUserId(),
                    NotificationType.CARD_SHARE_REJECTED,
                    "명함 공유 요청 거절",
                    "새 명함 공유 요청이 거절되었습니다.",
                    "SHARE_REQUEST:"+requestId
            );
            return NewCardShareDecisionResponse.rejected(requestId);
        }
        if(!"ACCEPT".equalsIgnoreCase(decision)){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"decision","invalid");
        }

        Card newCard = cardRepository.findById(req.newCardId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND,"newCardId","not_found"));

        User targetUser = userRepository.findById(req.targetUserId())
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND,"targetUserId","not_found"));

        upsertRelation(targetUser,newCard);
        long updateId = markWalletUpdated(targetUser,newCard.getCardId());

        NewCardShareRequestPayload accepted = req.withStatus("ACCEPTED");
        saveWithTtl(key, writeJson(accepted), NEW_CARD_REQUEST_TTL);

        notificationService.notifyUser(
                req.requesterUserId(),
                NotificationType.CARD_SHARE_ACCEPTED,
                "명함 공유 요청 수락",
                "새 명함 공유 요청이 수락되었습니다.",
                "SHARE_REQUEST:"+requestId
        );
        return NewCardShareDecisionResponse.accepted(requestId,updateId);
    }



    /**
     * 새 명함 요청 생성 결과
     */
    public record NewCardShareCreateResult(int requestCount, int skippedCount) {}

    // 유니크 4자리 공유 코드 생성 (Redis setIfAbsent로 유니크 보장)
    private int generateUniqueShareCode() {
        while (true) {
            int code = 1000 + new SecureRandom().nextInt(9000);
            String key = SHARE_CODE_KEY_PREFIX + code;

            Boolean ok = redisTemplate.opsForValue().setIfAbsent(key, "", SHARE_CODE_TTL);
            if (Boolean.TRUE.equals(ok)) {
                return code;
            }
        }
    }

    // 유니크 requestId 생성 (Redis setIfAbsent로 보장)
    private String generateUniqueRequestId() {
        while (true) {
            // base62 문자열 길이
            int len = 20;

            String id = "req_" + randomBase62(len);
            String key = SHARE_REQUEST_KEY_PREFIX + id;

            Boolean ok = redisTemplate.opsForValue().setIfAbsent(
                    key, "", REQUEST_TTL
            );
            if (Boolean.TRUE.equals(ok)) {
                return id;
            }
        }
    }

    /**
     * 요청 ID 생성(새 명함 공유 요청)
     */
    private String generateUniqueNewCardRequestId() {
        while (true) {
            String id = "newreq_" + randomBase62(20);
            String key = NEW_CARD_REQ_KEY_PREFIX + id;

            Boolean ok = redisTemplate.opsForValue().setIfAbsent(
                    key, "", NEW_CARD_REQUEST_TTL
            );
            if (Boolean.TRUE.equals(ok)) {
                return id;
            }
        }
    }

    // base62 랜덤 문자열 생성
    private String randomBase62(int len) {
        final String chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
        SecureRandom random = new SecureRandom();
        StringBuilder sb = new StringBuilder(len);
        for (int i = 0; i < len; i++) {
            sb.append(chars.charAt(random.nextInt(chars.length())));
        }
        return sb.toString();
    }

    // 관계 upsert (있으면 LINKED, 없으면 생성)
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

    // 명함첩 동기화 상태 업데이트 및 updateId 반환
    private long markWalletUpdated(User owner, Long updatedCardId) {
        Long userId = owner.getUserId();
        WalletSyncState state = walletSyncStateRepository.findById(userId)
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
        state.updatePendingCardIds(writeJson(pending));
        state.updateOccurredAt(LocalDateTime.now());

        walletSyncStateRepository.save(state);
        return state.getLastUpdateId();
    }
    private List<Long> parsePendingIds(String json) {
        if (json == null || json.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(json,
                    objectMapper.getTypeFactory().constructCollectionType(List.class, Long.class));
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }

    // Redis 저장 (TTL 포함)
    private void saveWithTtl(String key, String value, Duration ttl) {
        redisTemplate.opsForValue().set(key, value, ttl);
    }

    // JSON 직렬화
    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "share", "serialize_failed");
        }
    }

    // JSON 역직렬화
    private <T> T readJson(String raw, Class<T> type) {
        try {
            return objectMapper.readValue(raw, type);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "share", "deserialize_failed");
        }
    }

}