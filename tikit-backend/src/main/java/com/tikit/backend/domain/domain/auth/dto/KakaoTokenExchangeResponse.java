package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * AUTH-09 카카오 토큰 교환 응답 data DTO.
 */
@Schema(name = "KakaoTokenExchangeResponse", description = "AUTH-09 카카오 토큰 교환 응답 data")
public record KakaoTokenExchangeResponse(
        @Schema(description = "Access Token", example = "eyJ...", requiredMode = Schema.RequiredMode.REQUIRED)
        String accessToken,

        @Schema(description = "Refresh Token", example = "r1...", requiredMode = Schema.RequiredMode.REQUIRED)
        String refreshToken,

        @Schema(description = "Access 만료(초)", example = "3600", requiredMode = Schema.RequiredMode.REQUIRED)
        long accessTokenExpiresIn,

        @Schema(description = "Refresh 만료(초)", example = "1209600", requiredMode = Schema.RequiredMode.REQUIRED)
        long refreshTokenExpiresIn,

        @Schema(description = "사용자 요약", requiredMode = Schema.RequiredMode.REQUIRED)
        KakaoUserSummary user
) {
    /**
     * 카카오 로그인 사용자 요약 DTO.
     */
    @Schema(name = "KakaoUserSummary", description = "카카오 로그인 사용자 요약")
    public record KakaoUserSummary(
            @Schema(description = "사용자 ID", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
            Long userId,
            @Schema(description = "로그인 제공자", example = "KAKAO", requiredMode = Schema.RequiredMode.REQUIRED)
            String provider
    ) {}
}
