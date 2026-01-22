package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "MyCardListResponse", description = "내 명함 목록 조회 응답")
public record MyCardListResponse(
        @Schema(description = "명함 목록", requiredMode = Schema.RequiredMode.REQUIRED)
        List<MyCardSummary> cards,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {
}
