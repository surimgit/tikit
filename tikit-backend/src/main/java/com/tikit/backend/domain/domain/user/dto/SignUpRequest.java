package com.tikit.backend.domain.domain.user.dto;


import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * AUTH-01 일반 회원가입 요청 DTO
 * */
@Schema(name = "SignUpRequest", description = "일반 회원가입 요청 바디")
public record SignUpRequest(
        @Schema(description = "로그인 아이디",example = "minsu", maxLength = 50)
        @NotBlank
        @Size(max = 50)
        String loginId,

        @Schema(description = "비밀번호(정책은 추후 확정)", example = "P@ssw0rd!")
        @NotBlank
        String password,

        @Schema(description = "실명", example = "김민수", maxLength = 50)
        @NotBlank
        @Size(max = 50)
        String name,

        @Schema(description = "계정 찾기용 이메일", example = "minsu@sample.com", maxLength = 100)
        @NotBlank
        @Email
        @Size(max = 100)
        String email,

        @Schema(description = "전화번호", example = "01012345678", maxLength = 20)
        @NotBlank
        @Size(max = 20)
        String phoneNumber,

        @Schema(description = "기기 식별 UUID", example = "a3f1-2bcd-...", maxLength = 100, nullable = true)
        @Size(max = 100)
        String deviceUuid
) {}
