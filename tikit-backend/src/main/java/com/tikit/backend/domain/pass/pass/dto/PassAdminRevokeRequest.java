package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "PassAdminRevokeRequest", description = "관리자 출입 권한 회수 요청")
public record PassAdminRevokeRequest(
        @Schema(description = "회수 사유", example = "기간 만료 전 회수")
        String reason
) {}