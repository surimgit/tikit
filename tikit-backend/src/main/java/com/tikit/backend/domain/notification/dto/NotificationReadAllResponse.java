package com.tikit.backend.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 알림 모두 읽음 처리 응답 DTO
 * */
@Schema(name = "NotificationReadAllResponse", description = "알림 모두읽음 처리 응답")
        public record NotificationReadAllResponse(
                @Schema(description = "읽음 처리된 알림 개수", example = "12",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                int updatedCount,

                @Schema(description = "적용 기준 시각", example = "2026-01-15T18:00:00+09:00",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                String appliedUpToOccurredAt,

                @Schema(description = "서버 처리 시각(디버깅/동기화용)",
                        example = "2026-01-15T18:00:00+09:00",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                String serverTime
) {}
