package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * AUTH-01 회원가입 응답 data DTO.
 *
 * <p>가입 성공 시 사용자 기본 정보를 반환한다.</p>
 */
@Schema(name = "SignUpResponse", description = "AUTH-01 회원가입 응답 data")
public record SignUpResponse(
        @Schema(description = "사용자 ID", example = "12", requiredMode = Schema.RequiredMode.REQUIRED)
        Long userId,

        @Schema(description = "로그인 ID", example = "minsu", requiredMode = Schema.RequiredMode.REQUIRED)
        String loginId,

        @Schema(description = "이메일", example = "minsu@sample.com", requiredMode = Schema.RequiredMode.REQUIRED)
        String email,

        @Schema(description = "이름", example = "김민수", requiredMode = Schema.RequiredMode.REQUIRED)
        String name
) {}
