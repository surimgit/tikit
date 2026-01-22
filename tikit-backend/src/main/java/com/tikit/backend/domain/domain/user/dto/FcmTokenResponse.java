package com.tikit.backend.domain.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * USER-03 FCM 토큰 등록/갱신 응답 data DTO.
 */
@Schema(name = "FcmTokenResponse", description = "USER-03 FCM 토큰 등록/갱신 응답 data")
public record FcmTokenResponse(
        @Schema(description = "처리 결과", example = "OK", requiredMode = Schema.RequiredMode.REQUIRED)
        String result
) {}