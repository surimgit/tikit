package com.tikit.backend.domain.account.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(name = "AccountDeviceRegisterRequest", description = "계정 장비 UID 등록 요청")
public record AccountDeviceRegisterRequest(
        @Schema(description = "장비 UID", example = "60CE01A4AE30", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String deviceUid
) {}