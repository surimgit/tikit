package com.tikit.backend.domain.chat.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ChatRoomListUpdateDto {
    private Long roomId;
    private Long targetCardId; // <- 이거는 내 카드 중 하나 말하는거임
    private String lastMessage;
    private String createdAt;
    private int unreadCountIncrement;
}
