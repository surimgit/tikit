package com.tikit.backend.domain.domain.card.dto.create;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardCreateResponse", description = "내 명함 생성 응답")
public record MyCardCreateResponse(
        @Schema(description = "대표(메인) 명함 cardId", example = "1001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long mainCardId,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}