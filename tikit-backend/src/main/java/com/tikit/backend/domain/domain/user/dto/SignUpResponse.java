package com.tikit.backend.domain.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

/**
 * AUTH-01 일반 회원가입 응답 DTO.
 */
@Schema(name = "SignUpResponse", description = "일반 회원가입 결과 data")
@Builder
public record SignUpResponse(
        @Schema(description = "사용자 ID", example = "12")
        Long userId,

        @Schema(description = "로그인 아이디", example = "minsu")
        String loginId,

        @Schema(description = "이메일", example = "minsu@sample.com")
        String email,

        @Schema(description = "실명", example = "김민수")
        String name
) {}