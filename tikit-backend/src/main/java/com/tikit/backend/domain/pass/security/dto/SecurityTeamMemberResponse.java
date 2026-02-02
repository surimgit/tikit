package com.tikit.backend.domain.pass.security.dto;


import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "SecurityTeamMemberResponse", description = "보안팀 멤버 응답")
public record SecurityTeamMemberResponse(
        @Schema(description = "보안팀 멤버 User ID", example = "2001")
        Long memberUserId,

        @Schema(description = "활성 여부", example = "true")
        Boolean active,

        @Schema(description = "등록 시각", example = "2026-02-02T10:00:00")
        String createdAt
) {}