package com.tikit.backend.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.Map;

/**
 * 알림 상세 조회 응답 DTO
 */
@Schema(name = "NotificationDetailResponse", description = "알림 상세 조회 응답")
public record NotificationDetailResponse(
        @Schema(description = "알림 ID", example = "5001",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long notificationId,

        @Schema(description = "알림 타입", example = "CARD_UPDATED",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String type,

        @Schema(description = "제목", example = "명함이 업데이트 됐어",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String title,

        @Schema(description = "내용", example = "홍길동님의 회사명이 Tikit Inc.로 변경됨")
        String body,

        @Schema(description = "읽음 여부", example = "false",
                requiredMode = Schema.RequiredMode.REQUIRED)
        boolean isRead,

        @Schema(description = "생성 시각(UTC ISO-8601)", example = "2026-01-15T15:00:00Z",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String createdAt,

        @Schema(description = "읽은 시각(UTC ISO-8601)", example = "2026-01-15T15:05:00Z")
        String readAt,

        @Schema(description = "이동 대상 타입", example = "WALLET_CARD")
        String targetType,

        @Schema(description = "이동 대상 ID", example = "1001")
        Long targetId,

        @Schema(description = "타입별 추가 데이터")
        Map<String, Object> payload
) {}