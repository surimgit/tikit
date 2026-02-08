package com.tikit.backend.domain.wallet.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.card.dto.CardHistoryResponse;
import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.card.repository.CardRepository;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.card.repository.CardHistoryRepository;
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
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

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
    private final CardHistoryRepository cardHistoryRepository;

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

        // 상태를 LINKED로 변경
        relation.markLinked();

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

    /**
     * 특정 명함의 교환 내역 조회.
     * <p>
     * 해당 명함을 소유(저장)하고 있는 다른 사용자들의 목록을 반환한다.
     * 내가 그 사용자들의 명함을 가지고 있다면(맞교환), 그 명함의 정보(직책, 회사 등)를 우선 표시한다.
     * </p>
     */
    @Transactional(readOnly = true)
    public WalletExchangeHistoryResponse getExchangeHistory(long userId, long cardId) {
        Card card = cardRepository.findById(cardId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (!card.getOwner().getUserId().equals(userId)) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN);
        }

        // Relation(내 명함을 가진 정보)과 Card(내가 가진 상대방 명함)를 조인하여 조회
        List<Object[]> results = relationRepository.findExchangeHistory(userId, cardId);

        // 중복 제거 (내가 상대방의 명함을 여러 개 가지고 있을 경우 r_in이 중복되어 나옴)
        Map<Long, List<Object[]>> groupedByRelationId = results.stream()
                .collect(Collectors.groupingBy(
                        row -> ((Relation) row[0]).getRelationId()
                ));

        List<WalletExchangeHistoryResponse.ExchangeHistoryItem> history = groupedByRelationId.values().stream()
                .map(rows -> {
                    // 같은 r_in에 대해 여러 r_out(Card)이 있을 수 있음. 그 중 하나만 선택 (첫 번째)
                    Object[] row = rows.get(0);
                    Relation inRelation = (Relation) row[0];
                    
                    // 여러 카드 중 정보가 있는 것을 우선하거나, 단순히 첫 번째 카드를 사용
                    Card outCard = rows.stream()
                            .map(r -> (Card) r[1])
                            .filter(Objects::nonNull)
                            .findFirst()
                            .orElse(null);

                    String position = null;
                    String company = null;
                    String profileUrl = null;

                    if (outCard != null) {
                        position = outCard.getPosition();
                        company = outCard.getOrganization();
                        profileUrl = outCard.getProfileImageUrl();
                    }

                    return new WalletExchangeHistoryResponse.ExchangeHistoryItem(
                            inRelation.getRelationId(),
                            inRelation.getOwner().getName(),
                            position,
                            company,
                            profileUrl,
                            (inRelation.getMeetAt() != null ? inRelation.getMeetAt() : (inRelation.getCreatedAt() != null ? inRelation.getCreatedAt() : LocalDateTime.now())).toString(),
                            inRelation.getMeetPlaceAddr()
                    );
                })
                .sorted((a, b) -> b.date().compareTo(a.date())) // 최신순 정렬
                .toList();

        return new WalletExchangeHistoryResponse(history);
    }
    /**
     * cardId로 userID 조회하는 API
     * */
    @Transactional(readOnly = true)
    public WalletCardOwnerResponse getWalletCardOwnerId(long ownerId, long cardId) {
        Relation relation = relationRepository
                .findByOwner_UserIdAndTargetCard_CardId(ownerId, cardId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        Long targetUserId = relation.getTargetCard().getOwner().getUserId();
        return new WalletCardOwnerResponse(cardId, targetUserId);
    }

    /**
     * 타인 명함 히스토리 조회
     * - 공개된 명함이면 조회 가능
     * - 비공개 명함이면 "비공개입니다." 메시지 출력
     */
    @Transactional(readOnly = true)
    public List<CardHistoryResponse> getWalletCardHistory(long userId, long targetCardId) {
        // 1. 명함 조회
        Card card = cardRepository.findById(targetCardId)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        // 2. 권한 검사 (주인이 아니고 && 비공개라면)
        boolean isOwner = card.getOwner().getUserId().equals(userId);
        boolean isPublic = Boolean.TRUE.equals(card.getIsPublic());

        if (!isOwner && !isPublic) {
            throw new ApiException(ErrorCode.ERR_FORBIDDEN);
        }

        // 3. 통과되면 히스토리 리턴
        return cardHistoryRepository.findByCard_CardIdOrderByCreatedAtDesc(targetCardId)
                .stream()
                .map(CardHistoryResponse::from)
                .toList();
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
