package com.tikit.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "UserWithdrawResponse", description = "회원 탈퇴(하드 삭제) 응답")
public record UserWithdrawResponse (
    @Schema(description = "탈퇴한 사용자 ID", example = "1001",
            requiredMode = Schema.RequiredMode.REQUIRED)
    Long userId,

    @Schema(description = "탈퇴 처리 시각 (UTC)",example = "2026-01-29T10:12:11Z",
        requiredMode = Schema.RequiredMode.REQUIRED
    )
    String occurredAt
){
}