package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

/**
 * 공유 요청 Redis payload
 */
@Schema(name = "ShareRequestPayload", description = "공유 요청 Redis payload")
public record ShareRequestPayload(
        @Schema(description = "수신 요청 ID", example = "req_k8F3sL2pQ9xT1aB7cD0e",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String requestId,

        @Schema(description = "공유자 사용자 ID", example = "1001",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long ownerUserId,

        @Schema(description = "공유된 명함 ID", example = "12345",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long ownerCardId,

        @Schema(description = "요청자 사용자 ID", example = "2002",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long requesterUserId,

        @Schema(description = "요청 생성 시각(UTC)", example = "2026-01-16T00:00:00Z",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Instant createdAt,

        @Schema(description = "요청 만료 시각(UTC)", example = "2026-01-19T00:00:00Z",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Instant expiresAt,

        @Schema(description = "요청 상태", example = "PENDING",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String status
) {
    public ShareRequestPayload withStatus(String status) {
        return new ShareRequestPayload(
                requestId, ownerUserId, ownerCardId, requesterUserId, createdAt, expiresAt, status
        );
    }
}
