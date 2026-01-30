package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * EX-01 교환 세션 생성 요청 DTO
 * */
@Schema(name = "ExchangeSessionCreateRequest", description = "EX-01 교환 세션 생성 요청")
public record ExchangeSessionCreateRequest(
        @Schema(description = "상대 사용자 ID", example = "20", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        Long partnerUserId,

        @Schema(description = "내가 내보낼 카드 ID", example = "101", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        Long myCardId,

        @Schema(description = "상대에게 받을 카드 ID", example = "202", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        Long partnerCardId,

        @Schema(description = "만난 장소명", example = "스타벅스 역삼점")
        String placeName,

        @Schema(description = "위도", example = "37.5665")
        Double lat,

        @Schema(description = "경도", example = "126.9780")
        Double lng
) {
}
