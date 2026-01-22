package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardPatchResponse", description = "내 명함 수정 응답")
public record MyCardPatchResponse(
        @Schema(description = "수정된 명함 ID", example = "1001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
