package com.tikit.backend.domain.pass.group.entity;

import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * NFC 권한 그룹 엔티티
 * */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(
        name = "nfc_device_groups",
        uniqueConstraints = {
                @UniqueConstraint(
                        name = "uk_nfc_device_groups_owner_name",
                        columnNames = {"owner_user_id", "name"}
                )
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "NFCDeviceGroup",description = "NFC 권한 그룹")
public class NfcDeviceGroup{
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "group_id")
    @Schema(description = "그룹 ID", example = "2001")
    private Long groupId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_user_id", nullable = false)
    @Schema(description = "그룹 소유자(기기 등록자)")
    private User ownerUser;

    @Column(name = "name", length = 100, nullable = false)
    @Schema(description = "권한 그룹 이름", example = "A")
    private String name;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "생성 시각", example = "2026-01-31T12:00:00")
    private LocalDateTime createdAt;

    /**
     * 그룹명 변경.
     */
    public void changeName(String name) {
        this.name = name;
    }
}
