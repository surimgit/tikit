package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 장비 인증 토큰 재발급 응답 DTO.
 */
@Schema(name = "NfcDeviceTokenReissueResponse", description = "장비 인증 토큰 재발급 응답")
public record NfcDeviceTokenReissueResponse(
        @Schema(description = "장비 ID", example = "3001")
        Long deviceId,

        @Schema(description = "새 장비 인증 토큰(원문)", example = "NEW_RAW_DEVICE_TOKEN")
        String authToken,

        @Schema(description = "재발급 시각", example = "2026-02-01T10:10:00")
        LocalDateTime reissuedAt
) {}