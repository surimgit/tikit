package com.tikit.backend.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WalletRestoreResponse", description = "명함첩 명함 복구 응답")
public record WalletRestoreResponse(
        @Schema(description = "복구된 카드 ID", example = "2001")
        Long cardId,

        @Schema(description = "발생 시각(UTC)", example = "2026-01-17T10:12:11Z")
        String occurredAt
) {
}