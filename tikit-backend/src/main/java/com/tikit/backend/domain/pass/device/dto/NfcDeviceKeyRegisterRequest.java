package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(name = "NfcDeviceKeyRegisterRequest", description = "기기 공개키 등록 요청")
public record NfcDeviceKeyRegisterRequest(
        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String deviceUid,

        @Schema(description = "기기 공개키(PEM)", example = "-----BEGIN PUBLIC KEY-----\\n...\\n-----END PUBLIC KEY-----",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String publicKeyPem
) {}