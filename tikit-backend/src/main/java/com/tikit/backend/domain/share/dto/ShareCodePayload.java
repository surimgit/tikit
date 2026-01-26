package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

/**
 * Redis용 공유 코드 payload
 * */
@Schema(name = "ShareCodePayload", description = "공유 코드 Redis payload")
public record ShareCodePayload(
        @Schema(description = "공유된 내 명함 ID", example = "12345",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long myCardId,

        @Schema(description = "공유자 사용자 ID", example = "1001",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long ownerUserId,

        @Schema(description = "만료 시각(UTC)", example = "2026-01-16T00:00:00Z",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Instant expiresAt
) {
}
