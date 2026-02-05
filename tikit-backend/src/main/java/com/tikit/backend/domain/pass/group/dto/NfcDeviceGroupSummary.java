package com.tikit.backend.domain.pass.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * NFC 권한 그룹 요약 DTO.
 */
@Schema(name = "NfcDeviceGroupSummary", description = "NFC 권한 그룹 요약")
public record NfcDeviceGroupSummary(
        @Schema(description = "그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "그룹 이름", example = "A")
        String name
) {}