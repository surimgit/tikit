package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * NFC 장비 요약 DTO.
 */
@Schema(name = "NfcDeviceSummary", description = "NFC 장비 요약")
public record NfcDeviceSummary(
        @Schema(description = "기기 ID", example = "3001")
        Long deviceId,

        @Schema(description = "기기 이름", example = "기숙사 정문")
        String name,

        @Schema(description = "기기 고유 식별값(deviceUid)", example = "DEVICE-UID-XYZ")
        String deviceUid,

        @Schema(description = "기기 위치명", example = "본관 1층 로비")
        String locationName,

        @Schema(description = "기기 상태", example = "ACTIVE")
        String status
) {}