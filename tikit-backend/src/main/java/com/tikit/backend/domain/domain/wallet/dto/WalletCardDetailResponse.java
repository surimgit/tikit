package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.math.BigDecimal;

@Schema(name = "WalletCardDetailResponse", description = "명함첩 상세 조회 응답")
public record WalletCardDetailResponse(
        @Schema(description = "cardId(상대 명함 ID)", example = "2001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "명함 타입", example = "GENERAL")
        String cardType,

        @Schema(description = "닉네임", example = "김동현")
        String nickname,

        @Schema(description = "이메일", example = "do@health.com")
        String cardEmail,

        @Schema(description = "개인 연락처", example = "01099998888")
        String personPhone,

        @Schema(description = "회사 연락처", example = "051-123-4567")
        String companyPhone,

        @Schema(description = "FAX 번호", example = "051-999-8888")
        String faxNum,

        @Schema(description = "직책", example = "Fighter")
        String position,

        @Schema(description = "소속", example = "UFC")
        String organization,

        @Schema(description = "주소", example = "부산 해운대구 센텀로 123")
        String address,

        @Schema(description = "웹 주소", example = "https://ufc.example.com")
        String webUrl,

        @Schema(description = "자기소개", example = "아 오늘 운동되네요")
        String introduction,

        @Schema(description = "프로필 이미지 URL", example = "https://.../profile.png")
        String profileImageUrl,

        @Schema(description = "관계 상태", example = "LINKED")
        String status,

        @Schema(description = "메모", example = "이 사람 밤에 잠 안올거야")
        String memo,

        @Schema(description = "태그", example = "#UFC,#동기부여")
        String tags,

        @Schema(description = "폴더 ID(없으면 null)", example = "10")
        Long folderId,

        @Schema(description = "만난 시각", example = "2026-01-17T10:12:11Z")
        String meetAt,

        @Schema(description = "만난 장소명", example = "스타벅스 센텀점")
        String meetPlaceName,

        @Schema(description = "만난 장소 주소", example = "부산 해운대구 센텀로 25")
        String meetPlaceAddr,

        @Schema(description = "카카오 장소 ID(링크용)", example = "1234567890")
        String meetKakaoPlaceId,

        @Schema(description = "위도", example = "35.1796")
        BigDecimal meetLat,

        @Schema(description = "경도", example = "129.0756")
        BigDecimal meetLng,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
){}