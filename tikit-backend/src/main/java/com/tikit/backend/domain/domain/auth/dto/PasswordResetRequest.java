package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * AUTH-06 비밀번호 재설정 요청 DTO
 * */
@Schema(name = "PasswordResetRequest", description = "AUTH-06 비밀번호 재설정 요청")
public record PasswordResetRequest(
        @Schema(description = "이메일", example = "minsu@sample.com", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String email,

        @Schema(description = "이름", example = "김민수", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String name,

        @Schema(description = "휴대폰 번호", example = "01012345678", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String phoneNumber,

        @Schema(description = "새 비밀번호", example = "NewP@ss1!", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String newPassword,

        @Schema(description = "인증코드(옵션)", example = "123456")
        String verifyCode
) {}