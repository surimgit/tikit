package com.tikit.backend.domain.domain.card.repository;

import com.tikit.backend.domain.card.entity.Card;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * 명함(Card) 조회/관리 리포지토리.
 *
 * <p>내 명함 조회, 내 명함 단건 조회 등 기본 접근에 사용한다.</p>
 */
public interface CardRepository extends JpaRepository<Card, Long> {
    /**
     * 특정 사용자의 모든 명함 조회.
     */
    List<Card> findByOwner_UserId(Long ownerId);

    /**
     * 특정 사용자의 특정 명함 조회
     * */
    Optional<Card> findByCardIdAndOwner_UserId(Long cardId, Long ownerId);
}
