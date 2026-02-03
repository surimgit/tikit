package com.tikit.backend.domain.pass.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * NFC 권한 그룹 생성 응답 DTO.
 */
@Schema(name = "NfcDeviceGroupCreateResponse", description = "NFC 권한 그룹 생성 응답")
public record NfcDeviceGroupCreateResponse(
        @Schema(description = "그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "그룹 이름", example = "A")
        String name,

        @Schema(description = "소유자 ID", example = "1001")
        Long ownerUserId,

        @Schema(description = "생성 시각", example = "2026-02-01T22:30:00")
        LocalDateTime createdAt
) {}