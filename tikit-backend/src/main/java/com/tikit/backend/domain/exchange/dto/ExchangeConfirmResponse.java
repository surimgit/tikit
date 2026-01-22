package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * EX-02 교환 확정 요청 DTO
 * */
@Schema(name = "ExchangeConfirmResponse", description = "EX-02 교환 확정 응답")
public record ExchangeConfirmResponse(
        @Schema(description = "세션 ID", example = "b2c2f5f4-5b44-4a6c-9c40-9b8c0c78d1b5")
        String sessionId,

        @Schema(description = "세션 상태", example = "CONFIRMED")
        String status,

        @Schema(description = "확정 시간(UTC)", example = "2026-01-22T12:34:56Z")
        String confirmedAt
) {
}
