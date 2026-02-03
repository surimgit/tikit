package com.tikit.backend.domain.pass.security.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.util.List;

@Schema(name = "SecurityTeamMemberListResponse", description = "보안팀 멤버 목록 응답")
public record SecurityTeamMemberListResponse(
        @Schema(description = "보안팀 멤버 목록")
        List<SecurityTeamMemberResponse> items
) {}