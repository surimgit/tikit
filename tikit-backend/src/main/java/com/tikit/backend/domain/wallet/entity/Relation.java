package com.tikit.backend.domain.wallet.entity;

import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 명함첩 관계 엔티티.
 *
 * <p>
 * {@link User owner(User)}가 {@link Card 상대 명함(Card)}을 저장한 관계를 나타낸다.
 * </p>
 */
@Entity
@Table(name = "relations", indexes = {
        @Index(name = "idx_relations_owner_id", columnList = "owner_id"),
        @Index(name = "idx_relations_target_card_id", columnList = "target_card_id"),
        @Index(name = "idx_relations_status", columnList = "status")
})
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "Relation", description = "명함첩 관계 엔티티")
public class Relation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "relation_id")
    @Schema(description = "관계 ID", example = "1001")
    private Long relationId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    @Schema(description = "명함첩 소유자(User)")
    private User owner;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "target_card_id", nullable = false)
    @Schema(description = "저장된 상대 명함")
    private Card targetCard;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Schema(description = "관계 상태", example = "LINKED")
    private RelationStatus status;

    @Column(name = "memo", length = 1000)
    @Schema(description = "메모", example = "나의 맘에 쏙 들어버린 사람")
    private String memo;

    @Column(name = "tags", length = 255)
    @Schema(description = "태그", example = "#홈프로텍터,#울산")
    private String tags;

    @Column(name = "folder_id")
    @Schema(description = "폴더 ID(없으면 null)", example = "10")
    private Long folderId;

    @Column(name = "meet_at")
    @Schema(description = "만난 시각", example = "2026-01-17T10:12:11")
    private LocalDateTime meetAt;

    @Column(name = "meet_place_name", length = 100)
    @Schema(description = "만난 장소명", example = "스타벅스 센텀점")
    private String meetPlaceName;

    @Column(name = "meet_place_addr", length = 255)
    @Schema(description = "만난 장소 주소", example = "부산 해운대구 센텀로 25")
    private String meetPlaceAddr;

    @Column(name = "meet_kakao_place_id", length = 50)
    @Schema(description = "카카오 장소 ID(링크용)", example = "1234567890")
    private String meetKakaoPlaceId;

    @Column(name = "meet_lat", precision = 10, scale = 7)
    @Schema(description = "위도", example = "35.1796")
    private BigDecimal meetLat;

    @Column(name = "meet_lng", precision = 10, scale = 7)
    @Schema(description = "경도", example = "129.0756")
    private BigDecimal meetLng;

    @Column(name = "meet_weather", length = 45)
    @Schema(description = "날씨", example = "맑음")
    private String meetWeather;

    @Column(name = "meet_temp")
    @Schema(description = "기온", example = "24.5")
    private Double meetTemp;

    @Column(name = "created_at")
    @Schema(description = "생성 시각", example = "2026-01-01T00:00:00")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
    }

    public void moveToTrash() {
        this.status = RelationStatus.TRASH;
    }

    public void markLinked() {
        this.status = RelationStatus.LINKED;
    }

    public void updateMeetingContext(LocalDateTime meetAt, String meetPlaceName, BigDecimal meetLat, BigDecimal meetLng,
            String meetPlaceAddr, String meetKakaoPlaceId, String meetWeather, Double meetTemp) {
        this.meetAt = meetAt;
        this.meetPlaceName = meetPlaceName;
        this.meetLat = meetLat;
        this.meetLng = meetLng;
        this.meetPlaceAddr = meetPlaceAddr;
        this.meetKakaoPlaceId = meetKakaoPlaceId;
        this.meetWeather = meetWeather;
        this.meetTemp = meetTemp;
    }
}
