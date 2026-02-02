package com.tikit.backend.domain.pass.security.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "SecurityTeamMemberDeleteResponse", description = "보안팀 멤버 해제 응답")
public record SecurityTeamMemberDeleteResponse(
        @Schema(description = "결과", example = "OK")
        String result
) {}