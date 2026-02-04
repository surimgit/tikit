package com.tikit.backend.domain.pass.device.dto;


import com.tikit.backend.domain.pass.device.entity.NfcDeviceStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

/**
 * NFC 장비 등록 요청 DTO
 * */
@Schema(name = "NfcDeviceRegisterRequest", description = "NFC 장비 등록 요청")
public record NfcDeviceRegisterRequest(
        @Schema(description = "기기 이름", example = "기숙사 정문", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String name,

        @Schema(description = "기기 고유 식별값(deviceUid)", example = "ESP32-UID-XYZ",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String deviceUid,

        @Schema(description = "소유자 카드 ID (등록자가 직접 선택)", example = "1001",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long ownerCardId,

        @Schema(description = "기기 위치명", example = "본관 1층 로비")
        String locationName,

        @Schema(description = "기기 위치 주소", example = "부산광역시 ...")
        String locationAddr,

        @Schema(description = "보안 담당자 연락처", example = "01012345678")
        String securityContact,

        @Schema(description = "기기 상태", example = "ACTIVE")
        NfcDeviceStatus status,

        @Schema(description = "장비 메모", example = "야간에는 출입 제한")
        String note
) { }