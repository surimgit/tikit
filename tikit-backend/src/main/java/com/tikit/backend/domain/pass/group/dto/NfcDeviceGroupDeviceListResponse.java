package com.tikit.backend.domain.pass.group.dto;

import com.tikit.backend.domain.pass.device.dto.NfcDeviceSummary;
import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * 권한 그룹별 기기 목록 응답 DTO.
 */
@Schema(name = "NfcDeviceGroupDeviceListResponse", description = "권한 그룹별 기기 목록 응답")
public record NfcDeviceGroupDeviceListResponse(
        @Schema(description = "그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "기기 목록")
        List<NfcDeviceSummary> devices,

        @Schema(description = "총 개수", example = "2")
        int total
) {}