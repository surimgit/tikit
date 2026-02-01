package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * 티켓 교환 요청 DTO.
 */
@Schema(name = "PassTicketExchangeRequest", description = "티켓 교환 요청")
public record PassTicketExchangeRequest(
        @Schema(description = "티켓 ID", example = "a3f1b8c2d9e44c8aa1e2f9c3b4d5e6f7", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank
        String ticketId
) {}
