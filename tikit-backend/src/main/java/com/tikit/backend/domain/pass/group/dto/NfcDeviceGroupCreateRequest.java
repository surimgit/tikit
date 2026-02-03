package com.tikit.backend.domain.pass.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * NFC 권한 그룹 생성 요청 DTO.
 */
@Schema(name = "NfcDeviceGroupCreateRequest", description = "NFC 권한 그룹 생성 요청")
public record NfcDeviceGroupCreateRequest(
        @Schema(description = "권한 그룹 이름", example = "A", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String name
) {}