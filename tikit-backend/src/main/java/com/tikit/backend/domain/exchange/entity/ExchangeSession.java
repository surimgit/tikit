package com.tikit.backend.domain.exchange.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;

/**
 * 교환 세션 레디스 구현 클래스
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "ExchangeSession", description = "교환 세션 레디스 구현 클래스")
public class ExchangeSession {
    @Schema(description = "세션 ID", example = "b2c2f5f4-5b44-4a6c-9c40-9b8c0c78d1b5")
    private String sessionId;

    @Schema(description = "방장 유저 아이디", example = "10")
    private Long creatorUserId;

    @Schema(description = "상대 유저 아이디", example = "20")
    private Long partnerUserId;

    @Schema(description = "내가 내보낼 카드 ID", example = "101")
    private Long creatorCardId;

    @Schema(description = "상대에게 받을 카드 ID", example = "202")
    private Long partnerCardId;

    @Schema(description = "세션 상태", example = "PENDING")
    private ExchangeSessionStatus status;

    @Schema(description = "세션 만료 시간(UTC)", example = "2026-01-22T12:34:56Z")
    private Instant expiresAt;

    @Builder.Default
    @Schema(description = "확정 완료한 사용자 ID 목록")
    private Set<Long> confirmedUserIds = new HashSet<>();

    @Builder.Default
    @Schema(description = "사용자 ID별 1회용 코드 해시값")
    private Map<Long, String> codeHashes = new HashMap<>();

    @Schema(description = "만난 시간", example = "2024-05-20T14:30:00")
    private String meetAt;

    @Schema(description = "만난 장소명", example = "강남역")
    private String meetPlaceName;

    @Schema(description = "위도")
    private String meetLat;

    @Schema(description = "경도")
    private String meetLng;

    @Schema(description = "장소 주소")
    private String meetPlaceAddr;

    @Schema(description = "카카오 장소 ID")
    private String meetKakaoPlaceId;

    @Schema(description = "날씨")
    private String meetWeather;

    @Schema(description = "기온")
    private Double meetTemp;
}
