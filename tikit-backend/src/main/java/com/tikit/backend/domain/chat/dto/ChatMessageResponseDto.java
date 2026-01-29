package com.tikit.backend.domain.chat.dto;

import com.tikit.backend.domain.chat.entity.ChatMessage;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

import java.time.format.DateTimeFormatter;

@Getter
@Builder
@Schema(description = "채팅 메시지 응답 DTO")
public class ChatMessageResponseDto {
    @Schema(description = "메시지 ID", example = "101")
    private Long id;

    @Schema(description = "방 번호", example = "1")
    private Long roomId;

    @Schema(description = "보낸 사람 카드 ID", example = "5")
    private Long senderId;

    @Schema(description = "메시지 내용", example = "ㅎㅇ")
    private String message;

    @Schema(description = "메시지 타입 (TEXT/IMAGE/SYSTEM)", example = "TEXT")
    private String type;

    @Schema(description = "보낸 시간", example = "2026-01-29 12:05:00")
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
