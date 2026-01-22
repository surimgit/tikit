package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "WalletTrashListResponse", description = "휴지통 목록 조회 응답")
public record WalletTrashListResponse(
        @Schema(description = "휴지통 명함 목록",
                requiredMode = Schema.RequiredMode.REQUIRED)
        List<WalletCardSummary> cards,

        @Schema(description = "응답 발생 시각(UTC)",
                example = "2026-01-17T10:12:11Z",
                requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}