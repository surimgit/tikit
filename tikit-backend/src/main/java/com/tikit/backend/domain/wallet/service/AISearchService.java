package com.tikit.backend.domain.wallet.service;

import com.tikit.backend.domain.card.repository.RelationRepository;
import com.tikit.backend.domain.wallet.dto.WalletCardSummary;
import com.tikit.backend.domain.wallet.entity.Relation;
import com.tikit.backend.domain.wallet.mapper.WalletMapper;
import com.tikit.backend.global.infra.ai.AIServiceClient;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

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

        // 1. AI에서 검색 결과(Card ID 리스트) 가져오기
        List<Long> cardIds = aiServiceClient.searchCardIds(userId, query);

        if (cardIds == null || cardIds.isEmpty()) {
            return Collections.emptyList();
        }

        // 2. DB에서 실제 명함 정보 조회 (내 지갑에 있는 것만)
        List<Relation> relations = relationRepository.findByOwner_UserIdAndTargetCard_CardIdIn(userId, cardIds);

        // 3. AI 점수 순서(cardIds 순서)대로 정렬하기 위해 Map 생성
        Map<Long, Relation> relationMap = relations.stream()
                .collect(Collectors.toMap(r -> r.getTargetCard().getCardId(), Function.identity()));

        // 4. cardIds 순서대로 목록 생성 및 DTO 변환
        return cardIds.stream()
                .map(relationMap::get)
                .filter(java.util.Objects::nonNull) // DB에 없거나 삭제된 카드는 필터링
                .map(WalletMapper::toSummary)
                .toList();
    }
}
