package com.tikit.backend.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 알림 전송 데이터 DTO.
 */
@Schema(name = "NotificationPayload", description = "실시간 알림 전송 데이터")
public record NotificationPayload(
        @Schema(description = "알림 ID", example = "101")
        Long notificationId,

        @Schema(description = "알림 타입", example =
                "CARD_UPDATED")
        String type,

        @Schema(description = "알림 제목", example = "명함이 업데이트되었습니다.")
                String title,

        @Schema(description = "알림 메시지", example = "상대가 명함 정보를 수정했습니다.")
                String message,

        @Schema(description = "관련 URL 또는 ID", example =
                "card/2001")
        String relatedUrl,

        @Schema(description = "생성 시각(UTC)", example =
                "2026-01-23T12:00:00Z")
        String createdAt
) {}