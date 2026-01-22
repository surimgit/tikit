package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * AUTH-09 카카오 토큰 교환 요청 DTO.
 *
 * <p>idToken 또는 accessToken 중 하나 필수. 둘 다 오면 idToken 우선.</p>
 */
@Schema(name = "KakaoTokenExchangeRequest", description = "AUTH-09 카카오 토큰 교환 요청")
public record KakaoTokenExchangeRequest(
        @Schema(description = "카카오 idToken", example = "eyJ...", requiredMode = Schema.RequiredMode.NOT_REQUIRED)
        String idToken,

        @Schema(description = "카카오 accessToken", example = "kakao_at...", requiredMode =
                Schema.RequiredMode.NOT_REQUIRED)
        String accessToken
) {}
