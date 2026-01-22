package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardDefaultResponse", description = "교환 기본 명함 설정 응답")
public record MyCardDefaultResponse(
        @Schema(description = "대표 명함 cardId", example = "1001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
