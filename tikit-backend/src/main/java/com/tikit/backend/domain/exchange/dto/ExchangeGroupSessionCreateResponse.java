package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * EX-01G 오픈 그룹 교환 세션 생성 응답 DTO
 */
@Schema(name = "ExchangeGroupSessionCreateResponse", description = "EX-01G 오픈 그룹 교환 세션 생성 응답")
public record ExchangeGroupSessionCreateResponse(
        @Schema(description = "세션 ID", example = "exg_9wQ7sG2dLk")
        String sessionId,

        @Schema(description = "세션 만료 시각(UTC)", example = "2026-02-02T10:15:00Z")
        String expiresAt,

        @Schema(description = "참여 코드(호스트가 공유하는 코드)", example = "a9Zk2P")
        String code
) {}