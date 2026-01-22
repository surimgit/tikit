package com.tikit.backend.domain.domain.wallet.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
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
import java.util.Collections;
import java.util.List;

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
        List<Long> pendingIds = parsePendingIds(state.getPendingCardIds());

        return WalletMapper.toSyncResponse(state.getLastUpdateId(),pendingIds,cards);
    }

    /**
     * 명함첩 업데이트 체크
     * <p>
     * {@link WalletSyncState#getLastUpdateId() lastUpdateId}비교 후 변경 목록을 반환한다.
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
     * 방명록 작성.
     *
     * <p>도메인 정책에 따라 memo 또는 별도 테이블로 저장해야 한다.</p>
     */
    @Transactional
    public WalletGuestbookResponse writeGuestbook(long ownerId, long cardId, WalletGuestbookRequest req) {
        // 후순위로 밀려서 구현 안할 예정
        return new WalletGuestbookResponse("OK", nowUtc());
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
    @Transactional(readOnly = true)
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
