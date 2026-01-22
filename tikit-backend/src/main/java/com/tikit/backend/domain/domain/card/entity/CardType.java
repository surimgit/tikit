package com.tikit.backend.domain.domain.card.entity;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 명함 타입
 * */
@Schema(name = "CardType",description = "명함 타입")
public enum CardType {
    @Schema(description = "일반 명함")
    GENERAL,
    @Schema(description = "임시 출입증 성격 명함")
    PASS
}
