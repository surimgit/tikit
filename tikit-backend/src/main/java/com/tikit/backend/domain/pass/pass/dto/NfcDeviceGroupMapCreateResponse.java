package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 권한 그룹-기기 매핑 생성 응답 DTO.
 */
@Schema(name = "NfcDeviceGroupMapCreateResponse", description = "권한 그룹-기기 매핑 생성 응답")
public record NfcDeviceGroupMapCreateResponse(
        @Schema(description = "그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "기기 ID", example = "3001")
        Long deviceId,

        @Schema(description = "매핑 성공 여부", example = "true")
        boolean mapped,

        @Schema(description = "매핑 시각", example = "2026-02-01T11:00:00")
        LocalDateTime mappedAt
) {}