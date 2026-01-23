package com.tikit.backend.domain.wallet.entity;

import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 명함첩 동기화 상태 엔티티.
 *
 * <p>owner 기준 {@link WalletSyncState#lastUpdateId}와 {@link #pendingCardIds}(JSON Array)를 관리한다.</p>
 * */
@Entity
@Table(name = "wallet_sync_state")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "WalletSyncState", description = "명함첩 동기화 상태")
public class WalletSyncState {

    @Id
    @Column(name = "owner_id")
    @Schema(description = "owner 사용자 ID", example = "12")
    private Long ownerId;

    @MapsId
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id")
    @Schema(description = "owner 사용자(User)")
    private User owner;

    @Column(name = "last_update_id", nullable = false)
    @Schema(description = "owner 기준 동기화 버전", example = "42")
    private Long lastUpdateId;

    /**
     * 갱신이 필요한 카드 ID 목록(JSON Array).
     *
     * <p>DB에서는 JSON 타입, 애플리케이션에서는 문자열로 보관한다.</p>
     * <p>예: [2001,2002,2005]</p>
     */
    @Column(name = "pending_card_ids", columnDefinition = "json")
    private String pendingCardIds;


    @Column(name = "occurred_at")
    @Schema(description = "동기화 상태 발생 시각(내부용)", example = "2026-01-17T10:12:11")
    private LocalDateTime occurredAt;

    /**
     * pendingCardIds 갱신.
     */
    public void updatePendingCardIds(String pendingCardIds) {
        this.pendingCardIds = pendingCardIds;
    }

    /**
     * 발생 시각 갱신.
     */
    public void updateOccurredAt(LocalDateTime occurredAt) {
        this.occurredAt = occurredAt;
    }
    /**
     * lastUpdateId +1
     * */
    public void bumpUpdateId() {
        this.lastUpdateId = (this.lastUpdateId == null) ? 1L : this.lastUpdateId + 1L;
    }
}
