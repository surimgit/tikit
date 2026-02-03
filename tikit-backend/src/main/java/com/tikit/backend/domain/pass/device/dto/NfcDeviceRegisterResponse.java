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

        @Schema(description = "기기 고유 식별값(deviceUid)", example = "DEVICE-UID-XYZ")
        String deviceUid,

        @Schema(description = "기기 상태", example = "ACTIVE")
        String status,

        @Schema(description = "장비 인증 토큰(원문). 최초 등록 시 1회만 노출", example = "RAW_DEVICE_TOKEN")
        String authToken,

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

        @Schema(description = "등록 시각", example = "2026-02-01T10:00:00")
        LocalDateTime createdAt
) {}
