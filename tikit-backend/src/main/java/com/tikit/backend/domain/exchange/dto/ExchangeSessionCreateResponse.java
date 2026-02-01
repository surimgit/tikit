package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * EX-01 교환 요청 즉시 확정 응답
 */
@Schema(name = "ExchangeSessionCreateResponse", description = "EX-01 교환 요청 즉시 확정 응답")
public record ExchangeSessionCreateResponse(
        @Schema(description = "교환 상태", example = "CONFIRMED")
        String status,

        @Schema(description = "확정 시각(UTC)", example = "2026-01-22T12:34:56Z")
        String confirmedAt
) {
}
