package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PassAdminRevokeResponse", description = "관리자 출입 권한 회수 응답")
public record PassAdminRevokeResponse(
        @Schema(description = "결과", example = "OK")
        String result
) {}