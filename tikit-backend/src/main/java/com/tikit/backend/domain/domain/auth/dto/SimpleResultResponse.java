package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 단순 결과 응답 DTO
 * */
@Schema(name = "SimpleResultResponse", description = "단순 처리 결과 응답 data")
public record SimpleResultResponse(
        @Schema(description = "처리 결과", example = "OK", requiredMode = Schema.RequiredMode.REQUIRED)
        String result
) {}