package com.tikit.backend.domain.pass.security.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

@Schema(name = "SecurityTeamMemberCreateRequest", description = "보안팀 멤버 등록 요청")
public record SecurityTeamMemberCreateRequest(
        @Schema(description = "보안팀 멤버 User ID", example = "2001", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long memberUserId
) {}