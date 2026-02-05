package com.tikit.backend.domain.account.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(name = "AccountDeviceListResponse", description = "계정 장비 UID 목록 응답")
public record AccountDeviceListResponse(
        @Schema(description = "목록")
        List<AccountDeviceListItemResponse> items,

        @Schema(description = "총 개수", example = "2")
        int totalCount
) {}