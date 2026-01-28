package com.tikit.backend.domain.chat.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Builder
public class ChatRoomListDto {
    private Long roomId;
    private String name; // 방 이름
    private int unreadCount; // 안 읽은 메시지 수
    private String lastMessage; // 마지막 대화 내용
    private LocalDateTime lastMessageTime;
}
