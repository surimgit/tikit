package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
/**
 * EX-01 교환 요청 즉시 확정 응답
 */
@Schema(name = "ExchangeSessionCreateResponse", description = "EX-01 교환 세션 생성 응답")
public record ExchangeSessionCreateResponse(
        @Schema(description = "교환 상태", example = "CONFIRMED")
        String status,

        @Schema(description = "확정 시각(UTC). PENDING인 경우 null", example = "2026-01-22T12:34:56Z")
        String confirmedAt,

        @Schema(description = "세션 ID (PENDING일 때 필수)", example = "b2c2f5f4-5b44-4a6c-9c40-9b8c0c78d1b5")
        String sessionId,

        @Schema(description = "나의 1회용 코드 (PENDING일 때 발급)", example = "123456")
        String myOneTimeCode
) {
}
