package com.tikit.backend.domain.chat.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.cglib.core.Local;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@EntityListeners(AuditingEntityListener.class)
@Table(name = "chat_messages")
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "message_id")
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(name = "msg_type")
    private MessageType type; // ENTER, TALK

    @Column(name = "room_id")
    private Long roomId;    // 방 번호

    @Column(name = "sender_card_id")
    private Long senderId;    // 보낸 사람

    @Column(name = "content", columnDefinition = "TEXT")
    private String message;   // 내용

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt; // 보낸 시간

    @Builder
    public ChatMessage(MessageType type, Long roomId, Long senderId, String message, LocalDateTime createdAt) {
        this.type = type;
        this.roomId = roomId;
        this.senderId = senderId;
        this.message = message;
        this.createdAt = createdAt;
    }

    public enum MessageType {
        TEXT, IMAGE, SYSTEM
    }
}