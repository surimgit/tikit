package com.tikit.backend.domain.pass.group.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * 기기별 권한 그룹 목록 응답 DTO.
 */
@Schema(name = "NfcDeviceDeviceGroupListResponse", description = "기기별 권한 그룹 목록 응답")
public record NfcDeviceDeviceGroupListResponse(
        @Schema(description = "기기 ID", example = "3001")
        Long deviceId,

        @Schema(description = "그룹 목록")
        List<NfcDeviceGroupSummary> groups,

        @Schema(description = "총 개수", example = "3")
        int total
) {}