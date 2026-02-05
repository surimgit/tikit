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
        Integer durationMinutes,

        @Schema(description = "만난 장소명 (선택)", example = "강남 파이낸스센터")
        String placeName,

        @Schema(description = "위도 (선택)", example = "37.5001")
        Double lat,

        @Schema(description = "경도 (선택)", example = "127.0364")
        Double lng,

        @Schema(description = "주소 (선택)", example = "서울 강남구 테헤란로 152")
        String placeAddr
) {}