package com.tikit.backend.domain.chat.repository;

import com.tikit.backend.domain.chat.entity.ChatParticipant;
import jakarta.persistence.Entity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ChatParticipantRepository extends JpaRepository<ChatParticipant, Long> {
    // 유저가 이 방에 이미 들어와 있는지 확인
    Optional<ChatParticipant> findByChatRoom_IdAndCard_CardId(Long roomId, Long cardId);

    // 존재 여부 확인
    boolean existsByChatRoom_IdAndCard_CardId(Long roomId, Long cardId);

    // 방에 있는 사람 수 세기 (인원수 표시용)
    long countByChatRoom_Id(Long roomId);

    @EntityGraph(attributePaths = {"card", "card.owner"})
    List<ChatParticipant> findByChatRoomId(Long roomId);

    @Query("SELECT COUNT(cp) > 0 " +
            "FROM ChatParticipant cp " +
            "JOIN cp.card c " +
            "WHERE cp.chatRoom.id = :roomId AND c.owner.userId = :userId")
    boolean existsByRoomIdAndUserId(@Param("roomId") Long roomId, @Param("userId") Long userId);
}