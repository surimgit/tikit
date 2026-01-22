package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;


/**
 * AUTH-01 회원가입 요청 DTO.
 *
 * <p>로컬 계정을 생성하기 위한 입력값을 담는다.</p>
 */
@Schema(name = "SignUpRequest", description = "AUTH-01 회원가입 요청")
public record SignUpRequest(
        @Schema(description = "로그인 ID", example = "minsu", maxLength = 50, requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank @Size(max = 50)
        String loginId,

        @Schema(description = "비밀번호(정책 적용)", example = "P@ssw0rd!", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank
        String password,

        @Schema(description = "실명", example = "김민수", maxLength = 50, requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank @Size(max = 50)
        String name,

        @Schema(description = "이메일", example = "minsu@sample.com", maxLength = 100, requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank @Email @Size(max = 100)
        String email,

        @Schema(description = "휴대폰 번호", example = "01012345678", maxLength = 20, requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotBlank @Size(max = 20)
        String phoneNumber,

        @Schema(description = "디바이스 UUID", example = "a3f1-...", maxLength = 100)
        @Size(max = 100)
        String deviceUuid
) {
}
