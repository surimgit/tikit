package com.tikit.backend.domain.pass.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * NFC 장비 등록 응답 DTO.
 */
@Schema(name = "NfcDeviceRegisterResponse", description = "NFC 장비 등록 응답")
public record NfcDeviceRegisterResponse(
        @Schema(description = "장비 ID", example = "3001")
        Long deviceId,

        @Schema(description = "기기 이름", example = "기숙사 정문")
        String name,

        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ")
        String deviceUid,

        @Schema(description = "기기 상태", example = "ACTIVE")
        String status,

        @Schema(description = "기기 소유자 ID", example = "1001")
        Long ownerUserId,

        @Schema(description = "기기 위치명", example = "본관 1층 로비")
        String locationName,

        @Schema(description = "기기 위치 주소", example = "부산광역시 ...")
        String locationAddr,

        @Schema(description = "보안 담당자 연락처", example = "01012345678")
        String securityContact,

        @Schema(description = "장비 메모", example = "야간에는 출입 제한")
        String note,

        @Schema(description = "등록 시각", example = "2026-02-04T10:00:00")
        LocalDateTime createdAt,

        @Schema(description = "소유자용 출입증 nfcUuid", example = "NFC-UUID-XYZ")
        String nfcUuid,

        @Schema(description = "소유자용 출입증 ID", example = "8001")
        Long ownerPassId
) {}
