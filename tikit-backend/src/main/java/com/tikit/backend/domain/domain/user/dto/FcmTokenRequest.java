package com.tikit.backend.domain.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * USER-03 FCM 토큰 등록/갱신 요청 DTO.
 */
@Schema(name = "FcmTokenRequest", description = "USER-03 FCM 토큰 등록/갱신 요청")
public record FcmTokenRequest(
        @Schema(description = "FCM 토큰", example = "fcm_xxx", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String fcmToken,

        @Schema(description = "플랫폼", example = "ANDROID", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String platform,

        @Schema(description = "디바이스 식별자", example = "a1b2c3")
        String deviceId
) {}