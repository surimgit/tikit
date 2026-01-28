package com.tikit.backend.domain.chat.repository;

import com.tikit.backend.domain.chat.entity.ChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByRoomIdOrderByCreatedAtAsc(Long roomId);

    @Query("select COUNT(m) from ChatMessage m where m.roomId = :roomId and m.id > :lastReadMessageId")
    int countUnreadMessage(@Param("roomId") Long roomId, @Param("lastReadMessageId") Long lastReadMessageId);

    // 마지막 메시지 가져오기(미리보기용)
    ChatMessage findFirstByRoomIdOrderByCreatedAtDesc(Long roomId);

    // 가장 최신 메시지 가져오기(읽음 처리용)
    ChatMessage findTopByRoomIdOrderByIdDesc(Long roomId);

}