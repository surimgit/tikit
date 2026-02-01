package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * 새 명함 공유 요청 수락/거절 요청 DTO
 * */
@Schema(description = "새 명함 공유 요청 수락/거절 요청")
public record NewCardShareDecisionRequest(
        @Schema(description = "결정 값(ACCEPT/REJECT)",example = "ACCEPT")
        @NotBlank
        String decision
) {
}
