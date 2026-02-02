package com.tikit.backend.domain.wallet.service;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.tikit.backend.domain.ai.AIServiceClient;
import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.wallet.dto.WalletCardSummary;
import com.tikit.backend.domain.wallet.entity.Relation;
import com.tikit.backend.domain.wallet.mapper.WalletMapper;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class AISearchService {

    private final AIServiceClient aiServiceClient;
    private final RelationRepository relationRepository;

    @Transactional(readOnly = true)
    public List<WalletCardSummary> searchMyCards(Long userId, String query) {
        // [방어 로직] 쿼리가 비어있으면 검색하지 않고 빈 리스트 반환
        if (query == null || query.isBlank()) {
            return Collections.emptyList();
        }

        // 1. AI에서 검색 결과(Result 리스트) 가져오기
        var aiResults = aiServiceClient.searchCards(userId, query);

        // [Filtering & Fallback] 
        // 점수가 0.3 이상인 결과만 필터링하여 유효한 결과만 남김.
        // 필터링 후 결과가 하나도 남지 않으면, 검색 품질이 낮다고 판단하여 DB LIKE 검색(Fallback) 수행.
        double semanticThreshold = 0.3;
        
        List<Long> cardIds = aiResults.stream()
                .filter(r -> r.score() >= semanticThreshold)
                .map(com.tikit.backend.domain.ai.AISearchResponse.Result::card_id)
                .toList();

        if (cardIds.isEmpty()) {
            return performFallbackSearch(userId, query);
        }

        // 2. DB에서 실제 명함 정보 조회 (내 지갑에 있는 것만)
        List<Relation> relations = relationRepository.findByOwner_UserIdAndTargetCard_CardIdIn(userId, cardIds);

        // 3. AI 점수 순서(cardIds 순서)대로 정렬하기 위해 Map 생성
        Map<Long, Relation> relationMap = relations.stream()
                .collect(Collectors.toMap(r -> r.getTargetCard().getCardId(), Function.identity()));

        // 4. cardIds 순서대로 목록 생성 및 DTO 변환
        List<WalletCardSummary> results = cardIds.stream()
                .map(relationMap::get)
                .filter(java.util.Objects::nonNull) // DB에 없거나 삭제된 카드는 필터링
                .map(WalletMapper::toSummary)
                .collect(Collectors.toList());
        
        // AI 결과가 있었지만 DB 조회 매칭 실패로 0건이 된 경우에도 Fallback 시도
        if (results.isEmpty()) {
            return performFallbackSearch(userId, query);
        }

        return results;
    }

    /**
     * DB LIKE 검색 (Fallback)
     */
    private List<WalletCardSummary> performFallbackSearch(Long userId, String query) {
        // 검색어 공백 제거 및 토큰화 처리 여부는 기획에 따라 결정 (여기선 단순 포함 검색)
        String keyword = query.trim();
        List<Relation> relations = relationRepository.searchByKeyword(userId, keyword);
        
        return relations.stream()
                .map(WalletMapper::toSummary)
                .collect(Collectors.toList());
    }
}
