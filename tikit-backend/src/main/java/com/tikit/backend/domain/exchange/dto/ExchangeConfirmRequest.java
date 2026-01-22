package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * EX-02 교환 확정 요청 DTO
 * */
@Schema(name = "ExchangeConfirmRequest", description = "EX-02 교환 확정 요청")
public record ExchangeConfirmRequest(
        @Schema(description = "상대 1회 코드", example = "482913", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank
        String partnerOneTimeCode
) {
}
