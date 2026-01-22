package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Access - Refresh Token 쌍인 DTO
 * */
@Schema(name = "TokenPair", description = "Access/Refresh 토큰 페어")
public record TokenPair(
        @Schema(description = "Access Token", example = "eyJ...", requiredMode = Schema.RequiredMode.REQUIRED)
        String accessToken,

        @Schema(description = "Refresh Token", example = "r1...", requiredMode = Schema.RequiredMode.REQUIRED)
        String refreshToken,

        @Schema(description = "Access 만료(초)", example = "3600", requiredMode = Schema.RequiredMode.REQUIRED)
        long accessTokenExpiresIn,

        @Schema(description = "Refresh 만료(초)", example = "1209600", requiredMode = Schema.RequiredMode.REQUIRED)
        long refreshTokenExpiresIn

) {
}
