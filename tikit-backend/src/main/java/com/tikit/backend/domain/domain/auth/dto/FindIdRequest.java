package com.tikit.backend.domain.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * AUTH-05 아이디 찾기 요청 DTO
 * */
@Schema(name = "FindIdRequest", description = "AUTH-05 아이디 찾기 요청")
public record FindIdRequest(
        @Schema(description = "이름", example = "김민수", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String name,

        @Schema(description = "휴대폰 번호", example = "01012345678", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotBlank
        String phoneNumber
) {
}
