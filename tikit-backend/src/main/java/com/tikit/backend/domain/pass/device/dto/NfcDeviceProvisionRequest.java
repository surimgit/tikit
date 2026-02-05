package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * NFC 기기 프로비저닝 요청 DTO
 */
@Schema(name = "NfcDeviceProvisionRequest", description = "NFC 기기 프로비저닝 요청")
public record NfcDeviceProvisionRequest(
        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String deviceUid,

        @Schema(description = "서명(Base64). message=deviceUid", example = "MEUCIQ...==",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String signature
) {}