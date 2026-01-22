package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(name = "WalletMetLocationResponse", description = "만난 장소 조회 응답")
public record WalletMetLocationResponse(
        @Schema(description = "cardId(상대 명함 ID)", example = "2001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "만난 시각", example = "2026-01-17T10:12:11Z")
        String meetAt,

        @Schema(description = "만난 장소명", example = "스타벅스 센텀점")
        String meetPlaceName,

        @Schema(description = "만난 장소 주소", example = "부산 해운대구 센텀로 25")
        String meetPlaceAddr,

        @Schema(description = "카카오 장소 ID(링크용)", example = "1234567890")
        String meetKakaoPlaceId,

        @Schema(description = "위도", example = "35.1796")
        BigDecimal meetLat,

        @Schema(description = "경도", example = "129.0756")
        BigDecimal meetLng,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}