package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 후순위로 밀려나 개발 미정
 * */
@Schema(name = "WalletGuestbookResponse", description = "방명록 작성 응답")
public record WalletGuestbookResponse(
        @Schema(description = "결과", example = "OK",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String result,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}