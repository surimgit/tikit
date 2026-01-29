package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 새 명함 공유 요청 생성 결과 응답 DTO
 */
@Schema(description = "새 명함 공유 요청 생성 결과")
public record NewCardShareCreateResponse(
        @Schema(description = "생성된 요청 수",example = "5")
        int requestCount,

        @Schema(description = "중복 제거 된 대상 수",example = "2")
        int skippedCount
) {}