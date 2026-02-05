package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 전역 코드 인덱스 Payload
 */
@Schema(name = "ExchangeGroupCodeIndex", description = "전역 코드 인덱스 Payload")
public record ExchangeGroupCodeIndex(
        @Schema(description = "세션 ID") String sessionId
) {}