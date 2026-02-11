package com.tikit.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * USER-01 내 정보 조회 응답 data DTO.
 *
 * <p>외부 노출 시간은 occurredAt(UTC)만 사용한다.</p>
 */
@Schema(name = "UserMeResponse", description = "내 정보 조회/수정 응답")
public record UserMeResponse(
        @Schema(description = "사용자 PK-ID", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
        Long userId,

        @Schema(description = "로그인 ID", example = "minsu01", requiredMode = Schema.RequiredMode.REQUIRED)
        String loginId,

        @Schema(description = "이메일", example = "minsu@sample.com")
        String email,

        @Schema(description = "이름", example = "김민수", requiredMode = Schema.RequiredMode.REQUIRED)
        String name,

        @Schema(description = "휴대폰 번호", example = "01012345678")
        String phoneNumber,

        @Schema(description = "로그인 제공자", example = "GENERAL", requiredMode = Schema.RequiredMode.REQUIRED)
        String provider,

        @Schema(description = "앱 시작 시 기본으로 노출할 대표(메인) 명함 ID", example = "1001")
        Long mainCardId,

        @Schema(description = "디바이스 UUID", example = "a1b2c3...")
        String deviceUuid,

        @Schema(description = "관리자 여부", example = "false", requiredMode = Schema.RequiredMode.REQUIRED)
        boolean isAdmin,

        @Schema(description = "프로필 이미지 URL", example = "https://...")
        String profileImageUrl,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-15T01:20:00Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
