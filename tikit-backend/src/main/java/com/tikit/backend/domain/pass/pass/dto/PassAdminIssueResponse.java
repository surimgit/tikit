package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PassAdminIssueResponse", description = "관리자 임시 출입증 발급 응답")
public record PassAdminIssueResponse(
        @Schema(description = "발급된 passId", example = "7001")
        Long passId,

        @Schema(description = "발급 상태", example = "ACTIVE")
        String status
) {}