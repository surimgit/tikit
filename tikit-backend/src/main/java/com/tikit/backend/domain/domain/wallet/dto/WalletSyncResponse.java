package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "WalletSyncResponse", description = "명함첩 동기화 응답")
public record WalletSyncResponse(
        @Schema(description = "owner 기준 lastUpdateId", example = "12", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long lastUpdateId,

        @Schema(description = "동기화 대상 카드 ID 목록(JSON Array)", example = "[2001,2002,2005]")
        List<Long> pendingCardIds,

        @Schema(description = "변경된 명함 목록(없으면 빈 리스트)", requiredMode =
                Schema.RequiredMode.REQUIRED)
        List<WalletCardSummary> cards,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}