package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 태깅 검증 응답 DTO.
 */
@Schema(name = "PassVerifyResponse", description = "태깅 검증 응답")
public record PassVerifyResponse(
        @Schema(description = "통과 여부", example = "true")
        boolean allowed,

        @Schema(description = "사유 코드", example = "ALLOWED")
        String reason
) {}