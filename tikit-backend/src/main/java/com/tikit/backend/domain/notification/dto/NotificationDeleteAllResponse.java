package com.tikit.backend.domain.notification.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 알림 전체 삭제 응답 DTO
 * */
@Schema(name = "NotificationDeleteAllResponse", description = "알림 전체 삭제 응답")
        public record NotificationDeleteAllResponse(
                @Schema(description = "삭제된 건수", example = "20",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                int deletedCount,

                @Schema(description = "적용 기준(있으면)", example = "2026-01-15T18:00:00+09:00")
                String appliedUpToOccurredAt,

                @Schema(description = "서버 처리 시각", example = "2026-01-15T18:10:00+09:00",
                        requiredMode = Schema.RequiredMode.REQUIRED)
                String serverTime
        ) {}
