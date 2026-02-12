package com.tikit.backend.domain.chat.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Schema(description = "채팅 메시지 전송 DTO")
public class ChatMessageDto {
    public enum MessageType {
        TEXT,   // 일반 대화
        IMAGE,  // 이미지
        SYSTEM // 입장/퇴장 등 시스템 알림
    }

    @Schema(description = "메시지 타입", example = "TEXT")
    private MessageType type; // 메시지 타입

    @Schema(description = "방 번호", example = "1")
    private Long roomId;    // 방 번호

    @Schema(description = "보낸 사람 카드 ID", example = "5")
    private Long senderId;    // 보낸 사람

    @Schema(description = "메시지 내용", example = "반갑습니다~")
    private String message;   // 메시지 내용

    @Schema(description = "전송 시간 (서버에서 설정)", hidden = true)
    private String createdAt;

    @Schema(description = "안 읽은 사람 수 (서버에서 설정)", hidden = true)
    private int unreadCount;
}