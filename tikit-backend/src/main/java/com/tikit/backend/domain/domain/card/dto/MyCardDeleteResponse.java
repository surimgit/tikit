package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardDeleteResponse", description = "내 명함 삭제 응답")
public record MyCardDeleteResponse(
        @Schema(description = "삭제된 cardId", example = "1001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
