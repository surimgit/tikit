package com.tikit.backend.domain.chat.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Builder
@Schema(description = "채팅방 목록 응답 DTO")
public class ChatRoomListDto {
    @Schema(description = "방 번호", example = "1")
    private Long roomId;

    @Schema(description = "방 이름", example = "점심 팟")
    private String name; // 방 이름

    @Schema(description = "안 읽은 메시지 수", example = "3")
    private int unreadCount; // 안 읽은 메시지 수

    @Schema(description = "마지막 메시지 내용", example = "오늘 뭐 먹을까요?")
    private String lastMessage; // 마지막 대화 내용

    @Schema(description = "마지막 메시지 시간", example = "2026-01-29T12:00:00")
    private LocalDateTime lastMessageTime;

    @Schema(description = "상대방 프로필 이미지 URL (1:1 채팅인 경우)", example = "https://example.com/image.jpg")
    private String profileImageUrl;
}
