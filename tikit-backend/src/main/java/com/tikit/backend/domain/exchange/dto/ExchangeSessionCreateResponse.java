package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * EX-01 교환 세션 만들기 response
 * */
@Schema(name = "ExchangeSessionCreateResponse", description = "EX-01 교환 세션 만들기 response")
public record ExchangeSessionCreateResponse(
        @Schema(description = "세션 ID", example = "b2c2f5f4-5b44-4a6c-9c40-9b8c0c78d1b5")
        String sessionId,

        @Schema(description = "나의 일회용 코드", example = "482913")
        String myOneTimeCode,

        @Schema(description = "만료 시간 (UTC)", example = "2026-01-22T12:34:56Z")
        String expiresAt
) {
}
