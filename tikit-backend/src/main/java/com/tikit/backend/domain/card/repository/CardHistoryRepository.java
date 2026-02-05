package com.tikit.backend.domain.card.repository;

import com.tikit.backend.domain.card.entity.CardHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CardHistoryRepository extends JpaRepository<CardHistory, Long> {
    // 필요하면 여기에 '특정 카드의 히스토리 조회' 같은 메서드 추가 가능
    // List<CardHistory> findByCard_CardIdOrderByCreatedAtDesc(Long cardId);

    // 특정 명함의 히스토리를 최신순으로 조회
    List<CardHistory> findByCard_CardIdOrderByCreatedAtDesc(Long cardId);
}