package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(name = "NfcDeviceKeyRegisterResponse", description = "기기 공개키 등록 응답")
public record NfcDeviceKeyRegisterResponse(
        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ")
        String deviceUid,

        @Schema(description = "활성 여부", example = "true")
        Boolean active,

        @Schema(description = "등록 시각", example = "2026-02-04T10:00:00")
        LocalDateTime createdAt
) {}