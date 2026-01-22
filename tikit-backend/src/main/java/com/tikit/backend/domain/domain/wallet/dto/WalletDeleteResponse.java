package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WalletDeleteResponse", description = "명함첩 삭제/영구삭제 응답")
public record WalletDeleteResponse(
        @Schema(description = "삭제된 cardId", example = "2001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}