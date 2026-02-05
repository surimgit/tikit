package com.tikit.backend.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardSummary", description = "내 명함 요약")
public record MyCardSummary(
        @Schema(description = "명함 ID", example = "1001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "명함 타입", example = "GENERAL")
        String cardType,

        @Schema(description = "닉네임", example = "엄준식")
        String nickname,

        @Schema(description = "이메일", example = "user@domain.com")
        String cardEmail,

        @Schema(description = "개인 연락처", example = "01012345678")
        String personPhone,

        @Schema(description = "회사 연락처", example = "051-123-4567")
        String companyPhone,

        @Schema(description = "FAX 번호", example = "051-999-8888")
        String faxNum,

        @Schema(description = "직책", example = "CTO")
        String position,

        @Schema(description = "소속", example = "SSAFY")
        String organization,

        @Schema(description = "주소", example = "서울시 강남구")
        String address,

        @Schema(description = "프로필 이미지 URL", example = "https://.../profile.png")
        String profileImageUrl,

        @Schema(description = "디자인 템플릿 ID", example = "1")
        Integer designTemplate,

        @Schema(description = "대표(메인) 명함 여부", example = "true")
        boolean isMainCard,

        @Schema(description = "검색 노출 여부", example = "true")
        boolean isPublic
) {
}
