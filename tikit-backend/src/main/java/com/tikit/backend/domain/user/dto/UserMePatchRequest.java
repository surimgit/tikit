package com.tikit.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * USER-02 내 정보 수정 요청 DTO.
 *
 * <p>수정할 필드만 전달한다.</p>
 */
@Schema(name = "UserMePatchRequest", description = "USER-02 내 정보 수정 요청")
public record UserMePatchRequest(
        @Schema(description = "이름", example = "김민수")
        String name,

        @Schema(description = "휴대폰 번호", example = "01099998888")
        String phoneNumber,

        @Schema(description = "디바이스 UUID", example = "a1b2c3...")
        String deviceUuid,

        @Schema(description = "프로필 이미지 URL", example = "https://...")
        String profileImageUrl
) {}
