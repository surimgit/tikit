package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(name = "ShareCodeCreateRequest", description = "단체 공유 코드 생성 요청")
public record ShareCodeCreateRequest(
        @Schema(description = "공유할 내 명함 ID", example = "12345",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long myCardId
) {}
