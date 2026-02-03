package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * EX-02G 그룹 교환 확정 응답 DTO
 */
@Schema(name = "ExchangeGroupConfirmResponse", description = "EX-02G 그룹 교환 확정 응답")
public record ExchangeGroupConfirmResponse(
        @Schema(description = "세션 ID", example = "exg_9wQ7sG2dLk")
        String sessionId,

        @Schema(description = "확정 결과 상태", example = "CONFIRMED")
        String status,

        @Schema(description = "확정 시각(UTC)", example = "2026-02-02T10:06:30Z")
        String confirmedAt,

        @Schema(description = "호스트 명함 ID", example = "101")
        Long hostCardId
) {}