package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * AUTH-02 로컬 로그인 요청 DTO.
 * */

@Schema(name = "LoginRequest", description = "AUTH-02 로컬 로그인 요청")
public record LoginRequest (
        @Schema(description = "로그인 ID", example = "minsu",
                requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank @Size(max = 50)
        String loginId,

        @Schema(description = "비밀번호", example = "P@ssw0rd!", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String password
){}
