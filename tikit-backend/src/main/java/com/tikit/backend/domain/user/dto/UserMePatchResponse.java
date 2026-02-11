package com.tikit.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * USER-02 내 정보 수정 응답 data DTO.
 */
@Schema(name = "UserMePatchResponse", description = "USER-02 내 정보 수정 응답 data")
public record UserMePatchResponse(
        @Schema(description = "사용자 ID", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
        Long userId,

        @Schema(description = "이름", example = "김민수", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "휴대폰 번호", example = "01099998888")
        String phoneNumber,

        @Schema(description = "프로필 이미지 URL", example = "https://...")
        String profileImageUrl,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-15T01:20:00Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}