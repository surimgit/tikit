package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * NFC 기기 프로비저닝 응답 DTO
 */
@Schema(name = "NfcDeviceProvisionResponse", description = "NFC 기기 프로비저닝 응답")
public record NfcDeviceProvisionResponse(
        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ")
        String deviceUid,

        @Schema(description = "장비 인증 토큰(원문). 기기에서만 저장", example = "RAW_DEVICE_TOKEN")
        String authToken,

        @Schema(description = "발급 시각", example = "2026-02-04T10:00:00")
        LocalDateTime issuedAt
) {}