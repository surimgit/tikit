package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardDefaultRequest", description = "교환 기본 명함 설정 요청")
public record MyCardDefaultRequest(
        @Schema(description = "대표로 설정할 cardId", example = "1001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long mainCardId
) {
}
