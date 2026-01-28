package com.tikit.backend.domain.chat.dto;

import com.tikit.backend.domain.chat.entity.ChatMessage;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;

@Getter
@Builder
public class ChatMessageResponseDto {
    private Long id;
    private Long roomId;
    private Long senderId;
    private String message;
    private String type;
    private String createdAt;

    public static ChatMessageResponseDto from(ChatMessage entity){
        return ChatMessageResponseDto.builder()
                .id(entity.getId())
                .roomId(entity.getRoomId())
                .senderId(entity.getSenderId())
                .message(entity.getMessage())
                .type(entity.getType().name())
                .createdAt(entity.getCreatedAt() != null
                        ? entity.getCreatedAt().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"))
                        : "")
                .build();
    }
}
