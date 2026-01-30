package com.tikit.backend.domain.chat.entity;

import com.tikit.backend.domain.card.entity.Card;
import jakarta.persistence.*;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Getter
@NoArgsConstructor
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "chat_participants",
        uniqueConstraints = @UniqueConstraint(columnNames = {"room_id", "card_id"})) // 한 방에 중복 참여 방지
public class ChatParticipant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "room_id", nullable = false)
    private ChatRoom chatRoom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "card_id", nullable = false)
    private Card card;

    @Column(name = "joined_at")
    @CreatedDate
    private LocalDateTime joinedAt;

    // 안 읽은 메시지 계산용
    @Column(name = "last_read_message_id")
    private Long lastReadMessageId = 0L;

    @Builder
    public ChatParticipant(ChatRoom chatRoom, Card card, Long lastReadMessageId) {
        this.chatRoom = chatRoom;
        this.card = card;
        this.lastReadMessageId = lastReadMessageId;
    }

    public void updateLastReadMessageId(Long messageId) {
        this.lastReadMessageId = messageId;
    }
}