package com.tikit.backend.domain.account.device.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(name = "AccountDeviceListItemResponse", description = "계정 장비 UID 목록 아이템")
public record AccountDeviceListItemResponse(
        @Schema(description = "장비 UID", example = "60CE01A4AE30")
        String deviceUid,

        @Schema(description = "등록 시각", example = "2026-02-05T10:00:00")
        LocalDateTime createdAt
) {}