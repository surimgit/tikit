package com.tikit.backend.domain.domain.card.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "MyCardDetailResponse", description = "내 명함 상세 응답")
public record MyCardDetailResponse(
        @Schema(description = "명함 ID", example = "1001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "명함 타입", example = "GENERAL")
        String cardType,

        @Schema(description = "닉네임", example = "민수")
        String nickname,

        @Schema(description = "이메일", example = "minsu@sample.com")
        String cardEmail,

        @Schema(description = "개인 연락처", example = "01012345678")
        String personPhone,

        @Schema(description = "회사 연락처", example = "051-123-4567")
        String companyPhone,

        @Schema(description = "FAX 번호", example = "051-999-8888")
        String faxNum,

        @Schema(description = "직책", example = "Backend Engineer")
        String position,

        @Schema(description = "소속", example = "Tikit")
        String organization,

        @Schema(description = "주소", example = "부산 해운대구 센텀로 123")
        String address,

        @Schema(description = "웹 주소", example = "https://tikit.example.com")
        String webUrl,

        @Schema(description = "자기소개", example = "안녕하세요")
        String introduction,

        @Schema(description = "프로필 이미지 URL", example = "https://.../profile.png")
        String profileImageUrl,

        @Schema(description = "디자인 템플릿 ID", example = "1")
        Integer designTemplate,

        @Schema(description = "검색 노출 여부", example = "true")
        Boolean isPublic,

        @Schema(description = "대표(메인) 명함 여부", example = "true")
        boolean isMainCard,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
