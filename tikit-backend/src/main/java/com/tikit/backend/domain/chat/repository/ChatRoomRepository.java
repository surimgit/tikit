package com.tikit.backend.domain.chat.repository;

import com.tikit.backend.domain.chat.entity.ChatRoom;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {

    List<ChatRoom> findByParticipants_Card_CardId(Long cardId);
}