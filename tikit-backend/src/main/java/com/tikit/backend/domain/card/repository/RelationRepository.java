package com.tikit.backend.domain.card.repository;

import com.tikit.backend.domain.wallet.entity.Relation;
import com.tikit.backend.domain.wallet.entity.RelationStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.Query;

public interface RelationRepository extends JpaRepository<Relation, Long> {
    /**
     * 키워드 기반 하드 검색 (Fallback)
     * 이름, 회사, 직책, 이메일, 메모, 태그, 만난 장소 등 포함
     */
    @Query("SELECT r FROM Relation r " +
            "JOIN FETCH r.targetCard c " +
            "WHERE r.owner.userId = :userId " +
            "AND r.status = 'LINKED' " +
            "AND (" +
            "   LOWER(c.nickname) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(c.organization) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(c.position) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(c.cardEmail) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(r.memo) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(r.tags) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(r.meetPlaceName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
            "   LOWER(r.meetPlaceAddr) LIKE LOWER(CONCAT('%', :keyword, '%')) " +
            ")")
    List<Relation> searchByKeyword(@Param("userId") Long userId, @Param("keyword") String keyword);

    /**
     * 특정 사용자의 모든 관계 조회.
     */
    List<Relation> findByOwner_UserId(Long ownerId);

    /**
     * 특정 사용자의 상태별 관계 조회.
     */
    List<Relation> findByOwner_UserIdAndStatus(Long ownerId, RelationStatus status);

    /**
     * 특정 사용자의 특정 명함 관계 조회.
     */
    Optional<Relation> findByOwner_UserIdAndTargetCard_CardId(Long ownerId, Long cardId);

    /**
     * 특정 사용자의 관계 중 특정 상태 제외 조회.
     */
    List<Relation> findByOwner_UserIdAndStatusNot(Long ownerId, RelationStatus status);

    /**
     * CardId랑 연관되어있는 owner_id 조회
     * 그 카드를 가지고 있는 유저들
     * */
    List<Relation> findByTargetCard_CardId(Long cardId);

    /**
     * CardId랑 연관되어있는 owner_id 조회 + 연결되어있는 사람만
     * */
    List<Relation> findByTargetCard_CardIdAndStatus(Long cardId, RelationStatus status);

    /**
     * 특정 사용자의 특정 명함 리스트 조회 (AI 검색용)
     */
    List<Relation> findByOwner_UserIdAndTargetCard_CardIdIn(Long ownerId, List<Long> cardIds);

    /**
     * 특정 명함(cardId)을 저장한 관계(r_in)와,
     * 그 관계의 주인공(상대방)이 만든 명함 중 나(userId)에게 저장된 명함(targetCard)을 함께 조회.
     *
     * @return List<Object[]> : index 0 = Relation(내 명함을 가진 관계), index 1 = Card(내가 가진 상대방 명함, 없으면 null)
     */
    @Query("SELECT r_in, r_out.targetCard " +
            "FROM Relation r_in " +
            "LEFT JOIN Relation r_out ON r_out.owner.userId = :userId " +
            "   AND r_out.targetCard.owner.userId = r_in.owner.userId " +
            "   AND r_out.status = 'LINKED' " +
            "WHERE r_in.targetCard.cardId = :cardId " +
            "AND r_in.status = 'LINKED'")
    List<Object[]> findExchangeHistory(@Param("userId") Long userId, @Param("cardId") Long cardId);
}
