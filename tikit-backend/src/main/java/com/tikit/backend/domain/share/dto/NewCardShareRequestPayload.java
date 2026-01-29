package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.Instant;

/**
 * 새 명함 공유 요청 Redis 저장 Payload
 * */
@Schema(description = "새 명함 공유 요청 Redis 저장 Payload")
public record NewCardShareRequestPayload(
        @Schema(description = "요청 ID")
        String requestId,
        @Schema(description = "기준 카드 ID")
        Long baseCardId,
        @Schema(description = "새 카드 ID")
        Long newCardId,
        @Schema(description = "요청자 사용자 ID")
        Long requesterUserId,
        @Schema(description = "대상 사용자 ID")
        Long targetUserId,
        @Schema(description = "요청 시각")
        Instant requestedAt,
        @Schema(description = "만료 시각")
        Instant expiresAt,
        @Schema(description = "상태(PENDING/ACCEPTED/REJECTED)")
        String status
) {
    public NewCardShareRequestPayload withStatus(String next) {
        return new NewCardShareRequestPayload(
                requestId, baseCardId, newCardId, requesterUserId, targetUserId,
                requestedAt, expiresAt, next
        );
    }
}
