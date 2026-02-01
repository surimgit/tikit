package com.tikit.backend.domain.pass.security.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

/**
 * 보안 알림 목록 응답 DTO.
 */
@Schema(name = "SecurityAlertListResponse", description = "보안 알림 목록 응답")
public record SecurityAlertListResponse(
        @Schema(description = "보안 알림 목록")
        List<SecurityAlertItem> items,

        @Schema(description = "페이지(0부터)", example = "0")
        int page,

        @Schema(description = "페이지 크기", example = "20")
        int size,

        @Schema(description = "전체 요소 수", example = "12")
        long totalElements,

        @Schema(description = "전체 페이지 수", example = "1")
        int totalPages
) {}