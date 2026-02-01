package com.tikit.backend.domain.pass.pass.entity;

import com.tikit.backend.domain.card.entity.Card;
import com.tikit.backend.domain.pass.group.entity.NfcDeviceGroup;
import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 출입증 엔티티
 *
 * <p>DB는 이력/감사용, 실시간은 Redis에서 처리</p>
 * */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(
        name = "access_passes",
        indexes = {
                @Index(name = "card_id", columnList = "card_id"),
                @Index(name = "idx_nfc_uuid", columnList = "nfc_uuid"),
                @Index(name = "idx_access_passes_group", columnList = "group_id"),
                @Index(name = "idx_access_passes_issuer", columnList = "issuer_user_id")
        }
)
@Getter
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@AllArgsConstructor(access = lombok.AccessLevel.PRIVATE)
@Builder
@Schema(name = "AccessPass", description = "발급된 출입증")
public class AccessPass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "pass_id")
    @Schema(description = "출입증 ID", example = "3001")
    private Long passId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_id",nullable = false)
    @Schema(description = "권한을 부여받은 명함")
    private Card card;

    @Column(name = "nfc_uuid", length = 50, nullable = false)
    @Schema(description = "기기 검증용 암호화 키", example = "NFC-UUID-XYZ")
    private String nfcUuid;

    @Column(name = "is_master")
    @Schema(description = "마스터키 여부", example = "false")
    private Boolean isMaster;

    @Column(name = "start_at", nullable = false)
    @Schema(description = "시작 시간", example = "2026-01-31T12:00:00")
    private LocalDateTime startAt;

    @Column(name = "end_at", nullable = false)
    @Schema(description = "만료 시간", example = "2026-02-01T12:00:00")
    private LocalDateTime endAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Schema(description = "출입증 상태", example = "ACTIVE")
    private AccessPassStatus status;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "group_id", nullable = false)
    @Schema(description = "권한 그룹")
    private NfcDeviceGroup group;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "issuer_user_id", nullable = false)
    @Schema(description = "발급자")
    private User issuerUser;

    @Column(name = "revoked_at")
    @Schema(description = "폐기 시각", example = "2026-01-31T13:00:00")
    private LocalDateTime revokedAt;

    @Column(name = "revoked_reason", length = 255)
    @Schema(description = "폐기 사유", example = "허가되지 않은 태깅")
    private String revokedReason;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "발급 시각", example = "2026-01-31T12:00:00")
    private LocalDateTime createdAt;

    /**
     * 출입증 상태 변경.
     */
    public void changeStatus(AccessPassStatus status) {
        this.status = status;
    }

    /**
     * 출입증 폐기 처리.
     */
    public void revoke(String reason, LocalDateTime at) {
        this.status = AccessPassStatus.REVOKED;
        this.revokedReason = reason;
        this.revokedAt = at;
    }
}
