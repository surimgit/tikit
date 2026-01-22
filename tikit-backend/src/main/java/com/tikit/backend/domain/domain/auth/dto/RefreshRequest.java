package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * AUTH-03 토큰 재발급 요청 DTO.
 */
@Schema(name = "RefreshRequest", description = "AUTH-03 토큰 재발급 요청")
public record RefreshRequest(
        @Schema(description = "리프레시 토큰", example = "r1...",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String refreshToken
) {
}
