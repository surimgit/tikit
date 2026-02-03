package com.tikit.backend.domain.exchange.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.Instant;
import java.util.HashSet;
import java.util.Set;

/**
 * 오픈 그룹 교환 세션 (Redis 저장)
 * */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "ExchangeGroupSession", description = "오픈 그룹 교환 세션")
public class ExchangeGroupSession {
    @Schema(description = "세션 ID")
    private String sessionId;

    @Schema(description = "호스트 User ID")
    private Long hostUserId;

    @Schema(description = "호스트 명함 ID")
    private Long hostCardId;

    @Schema(description = "확정 완료된 참여자 User ID 목록")
    @Builder.Default
    private Set<Long> confirmedUserIds = new HashSet<>();

    @Schema(description = "세션 만료 시각(UTC)")
    private Instant expiresAt;

    @Schema(description = "세션 상태")
    private ExchangeGroupSessionStatus status;

    @Schema(description = "참여 코드 해시")
    private String codeHash;

    // Location & Weather Info (Host 기준)
    @Schema(description = "만난 장소명")
    private String placeName;

    @Schema(description = "위도")
    private Double lat;

    @Schema(description = "경도")
    private Double lng;

    @Schema(description = "주소")
    private String placeAddr;

    @Schema(description = "날씨 설명")
    private String weather;

    @Schema(description = "기온")
    private Double temp;
}
