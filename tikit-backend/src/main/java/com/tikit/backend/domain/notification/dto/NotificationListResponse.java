package com.tikit.backend.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * 알림 목록 조회 응답 DTO
 * */
@Schema(name = "NotificationListResponse", description = "알림 목록 조회 응답")
public record NotificationListResponse(
        @Schema(description = "알림 목록",
                requiredMode = Schema.RequiredMode.REQUIRED)
        List<NotificationItem> items,

        @Schema(description = "전체 미읽음 개수", example = "3",
                requiredMode = Schema.RequiredMode.REQUIRED)
        int unreadCount,

        @Schema(description = "현재 페이지(0부터)", example = "0",
                requiredMode = Schema.RequiredMode.REQUIRED)
        int page,

        @Schema(description = "페이지 크기", example = "20",
                requiredMode = Schema.RequiredMode.REQUIRED)
        int size,

        @Schema(description = "전체 알림 개수", example = "12",
                requiredMode = Schema.RequiredMode.REQUIRED)
        long totalElements,

        @Schema(description = "전체 페이지 수", example = "1",
                requiredMode = Schema.RequiredMode.REQUIRED)
        int totalPages
) {
}
