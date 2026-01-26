package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 단체 공유 코드 생성 응답
 */
@Schema(name = "ShareCodeResponse", description = "단체 공유 코드 생성 응답")
public record ShareCodeResponse(
        @Schema(description = "공유 코드", example = "1234",
                requiredMode = Schema.RequiredMode.REQUIRED)
        int shareCode,

        @Schema(description = "공유된 내 명함 ID", example = "12345",
                requiredMode = Schema.RequiredMode.REQUIRED)
        Long myCardId,

        @Schema(description = "코드 만료 시각", example = "2026-01-16T00:00:00",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String expiresAt
) {}
