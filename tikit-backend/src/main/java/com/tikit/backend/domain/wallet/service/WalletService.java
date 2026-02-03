package com.tikit.backend.domain.wallet.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.wallet.dto.*;
import com.tikit.backend.domain.wallet.entity.Relation;
import com.tikit.backend.domain.wallet.entity.RelationStatus;
import com.tikit.backend.domain.wallet.entity.WalletSyncState;
import com.tikit.backend.domain.wallet.mapper.WalletMapper;
import com.tikit.backend.domain.wallet.repository.WalletSyncStateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

/**
 * 명함첩(월렛) 서비스.
 *
 * <p>명함첩은 Relation 테이블을 기준으로 관리한다.</p>
 */
@Service
@RequiredArgsConstructor
public class WalletService {

    private final RelationRepository relationRepository;
    private final WalletSyncStateRepository walletSyncStateRepository;
    private final CardRepository cardRepository;
    private final ObjectMapper objectMapper;

    /**
     * 최초 전체 동기화
     * */
    @Transactional(readOnly = true)
    public WalletSyncResponse fullSync(long ownerId){
        WalletSyncState state = walletSyncStateRepository.findById(ownerId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));
        List<Relation> relations = parseTrashRelation(ownerId);

        List<WalletCardSummary> cards = relations.stream()
                .map(WalletMapper::toSummary)
                .toList();
        List<Long> pendingIds = pruneMissingPendingIds(state);

        return WalletMapper.toSyncResponse(state.getLastUpdateId(),pendingIds,cards);
    }

    /**
     * pendingCardIds에서 실제로 존재하지 않는 카드 ID를 제거하고,
     * 변경이 있으면 updateId를 증가시키며 occurredAt을 갱신한다.
     *
     * <p>조회 시점에 누락 ID를 정리하여 반복 조회 부하를 줄인다.</p>
     */
    private List<Long> pruneMissingPendingIds(WalletSyncState state){
        List<Long> pendingIds = parsePendingIds(state.getPendingCardIds());
        if(pendingIds.isEmpty()){
            return pendingIds;
        }

        List<Card> existingCards = cardRepository.findAllById(pendingIds);
        Set<Long> existingIds = new HashSet<>();
        for(Card c : existingCards){
            existingIds.add(c.getCardId());
        }
        List<Long> filtered = pendingIds.stream()
                .filter(existingIds::contains)
                .toList();

        if(filtered.size() != pendingIds.size()){
            state.updatePendingCardIds(writeJson(filtered));
            state.bumpUpdateId();
            state.updateOccurredAt(LocalDateTime.now());
            walletSyncStateRepository.save(state);
        }
        return filtered;
    }



    /**
     * 명함첩 업데이트 체크
     * <p>
     * {@code getLastUpdateId() lastUpdateId}비교 후 변경 목록을 반환한다.
     * </p>
     * */
    @Transactional(readOnly = true)
    public WalletSyncResponse sync(long ownerId,long lastUpdateId){
        WalletSyncState state = walletSyncStateRepository.findById(ownerId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));
        if(state.getLastUpdateId() == null|| state.getLastUpdateId()<=lastUpdateId){
            return WalletMapper.toSyncResponse(
                    state.getLastUpdateId(),
                    Collections.emptyList(),
                    List.of());
        }
        List<Relation> relations = relationRepository.findByOwner_UserIdAndStatusNot(
                ownerId, RelationStatus.TRASH
        );
        List<WalletCardSummary> cards = relations.stream()
                .map(WalletMapper::toSummary)
                .toList();
        List<Long> pendingIds = parsePendingIds(state.getPendingCardIds());

        return WalletMapper.toSyncResponse(state.getLastUpdateId(),pendingIds,cards);
    }

    /**
     * 명함첩 목록 조회(휴지통 제외)
     * */
    @Transactional(readOnly = true)
    public WalletCardListResponse listWalletCards(long ownerId){

        List<Relation> relations = parseTrashRelation(ownerId);

        List<WalletCardSummary> cards = relations.stream()
                .map(WalletMapper::toSummary)
                .toList();

        return new WalletCardListResponse(cards,nowUtc());
    }

    /**
     * 명함첩 상세 조회
     * */
    @Transactional(readOnly = true)
    public WalletCardDetailResponse getWalletCard(long ownerId,long cardId){
        Relation relation = relationRepository.findByOwner_UserIdAndTargetCard_CardId(ownerId,cardId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));

        return WalletMapper.toDetail(relation);
    }


    /**
     * 명함첩 삭제(휴지통 이동)
     * */
    @Transactional
    public WalletDeleteResponse deleteWalletCard(long ownerId,long cardId){
        Relation relation = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerId,cardId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));
        relation.moveToTrash();
        return new WalletDeleteResponse(cardId,nowUtc());
    }
    /**
     * 휴지통 목록 조회
     * */
    @Transactional(readOnly = true)
    public WalletTrashListResponse listTrash(long ownerId){
        List<Relation> relations = relationRepository.findByOwner_UserIdAndStatus(
                ownerId, RelationStatus.TRASH
        );
        List<WalletCardSummary> cards = relations.stream()
                .map(WalletMapper::toSummary)
                .toList();

        return new WalletTrashListResponse(cards,nowUtc());
    }
    /**
     * 휴지통 영구 삭제
     * */
    @Transactional
    public WalletDeleteResponse deleteTrash(long ownerId, long cardId){
        Relation relation = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerId,cardId)
                .orElseThrow(()->new ApiException(ErrorCode.ERR_NOT_FOUND));
        relationRepository.delete(relation);

        return new WalletDeleteResponse(cardId,nowUtc());
    }

    /**
     * 만난 장소 조회
     * */
    @Transactional(readOnly = true)
    public WalletMetLocationResponse getMetLocation(long ownerId,long cardId){
        Relation relation = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerId,cardId)
                .orElseThrow(()-> new ApiException(ErrorCode.ERR_NOT_FOUND));

        return WalletMapper.toMetLocation(relation);
    }

    /**
     * 방명록 작성 - 미구현 예정
     *
     * <p>도메인 정책에 따라 memo 또는 별도 테이블로 저장해야 한다.</p>
     */
    @Transactional
    public WalletGuestbookResponse writeGuestbook(long ownerId, long cardId, WalletGuestbookRequest req) {
        // 후순위로 밀려서 구현 안할 예정
        return new WalletGuestbookResponse("OK", nowUtc());
    }

    // 삭제한 명함 복구
    @Transactional
    public WalletRestoreResponse restoreWalletCard(long ownerId, long cardId) {
        Relation relation = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerId, cardId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        // 상태를 LINKED로 변경 (Entity에 해당 비즈니스 로직 메소드가 있다고 가정)
        // 만약 setter를 쓴다면: relation.setRelationStatus(RelationStatus.LINKED);
        relation.restore();

        return new WalletRestoreResponse(cardId, nowUtc());
    }

    /**
     * pendingCardIds를 JSON으로 직렬화한다.
     */
    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "walletSyncState", "serialize_failed");
        }
    }

    /**
     * pendingCardIds(JSON Array) 문자열을 List<Long>으로 변환한다.
     */
    private List<Long> parsePendingIds(String json) {
        if (json == null || json.isBlank()) return List.of();
        try {
            return objectMapper.readValue(json, new TypeReference<List<Long>>() {});
        } catch (Exception e) {
            return List.of();
        }
    }

    private String nowUtc() {
        return Instant.now().toString();
    }

    private List<Relation> parseTrashRelation(long ownerId){
        return relationRepository.findByOwner_UserIdAndStatusNot(
                ownerId, RelationStatus.TRASH
        );
    }

}
