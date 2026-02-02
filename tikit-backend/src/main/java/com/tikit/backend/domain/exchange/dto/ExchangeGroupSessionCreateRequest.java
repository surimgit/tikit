package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

/**
 * EX-01G 오픈 그룹 교환 세션 생성 요청 DTO
 */
@Schema(name = "ExchangeGroupSessionCreateRequest", description = "EX-01G 오픈 그룹 교환 세션 생성 요청")
public record ExchangeGroupSessionCreateRequest(
        @Schema(description = "호스트가 공유할 명함 ID", example = "101", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long hostCardId,

        @Schema(description = "세션 유효 시간(분). 기본 15분, 최대 30분", example = "15")
        @Min(1)
        @Max(30)
        Integer durationMinutes
) {}