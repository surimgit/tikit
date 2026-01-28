package com.tikit.backend.domain.chat.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ChatMessageDto {
    public enum MessageType {
        TEXT,   // 일반 대화
        IMAGE,  // 이미지
        SYSTEM  // 입장/퇴장 등 시스템 알림
    }

    private MessageType type; // 메시지 타입
    private Long roomId;    // 방 번호
    private Long senderId;    // 보낸 사람
    private String message;   // 메시지 내용
    private String createdAt;
}