package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

@Schema(name = "ShareDecisionRequest", description = "신규 명함 수신 수락/거절 요청")
public record ShareDecisionRequest(
        @Schema(description = "처리 결과", example = "ACCEPT",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String decision
) {}