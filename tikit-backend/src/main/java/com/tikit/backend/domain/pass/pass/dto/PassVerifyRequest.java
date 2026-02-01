package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * 태깅 검증 요청 DTO.
 */
@Schema(name = "PassVerifyRequest", description = "태깅 검증 요청")
public record PassVerifyRequest(
        @Schema(description = "장비 고유 UID", example = "DEVICE-UID-XYZ", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank
        String deviceUid,

        @Schema(description = "출입 토큰(nfcUuid)", example = "NFC-UUID-XYZ", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank
        String nfcUuid
) {}