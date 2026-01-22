package com.tikit.backend.domain.domain.card.dto.create;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardCreateRequest", description = "내 명함 생성 요청")
public record MyCardCreateRequest(
        @Schema(description = "명함 타입", example = "GENERAL")
        String cardType,

        @Schema(description = "닉네임", example = "신창섭")
        String nickname,

        @Schema(description = "명함 이메일", example = "user@domain.com")
        String cardEmail,

        @Schema(description = "개인 연락처", example = "01012345678")
        String personPhone,

        @Schema(description = "회사 연락처", example = "051-123-4567")
        String companyPhone,

        @Schema(description = "FAX 번호", example = "051-999-8888")
        String faxNum,

        @Schema(description = "직책", example = "Director")
        String position,

        @Schema(description = "소속", example = "Nexon")
        String organization,

        @Schema(description = "주소", example = "서울 강남구 테헤란로 123")
        String address,

        @Schema(description = "웹 주소", example = "https://example.com")
        String webUrl,

        @Schema(description = "자기소개", example = "반갑습니다. 용사님들")
        String introduction,

        @Schema(description = "프로필 이미지 URL", example = "https://.../profile.png")
        String profileImageUrl,

        @Schema(description = "디자인 템플릿 ID", example = "1")
        Integer designTemplate,

        @Schema(description = "검색 노출 여부", example = "true")
        Boolean isPublic
) {}