package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * AUTH-05 아이디 찾기 응답 data DTO.
 */
@Schema(name = "FindIdResponse", description = "AUTH-05 아이디 찾기 응답 data")
public record FindIdResponse(
        @Schema(description = "마스킹된 이메일", example = "mi***@sample.com", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String emailMasked
) {}