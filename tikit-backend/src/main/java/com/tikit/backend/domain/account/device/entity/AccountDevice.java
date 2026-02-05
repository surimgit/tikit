package com.tikit.backend.domain.account.device.entity;

import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(
        name = "account_devices",
        uniqueConstraints = @UniqueConstraint(name = "uk_account_devices_user_uid", columnNames = {"user_id",
                "device_uid"}),
        indexes = {
                @Index(name = "idx_account_devices_user", columnList = "user_id"),
                @Index(name = "idx_account_devices_uid", columnList = "device_uid")
        }
)
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "AccountDevice", description = "계정에 사전 등록된 장비 UID")
public class AccountDevice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "account_device_id")
    private Long accountDeviceId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User ownerUser;

    @Column(name = "device_uid", length = 64, nullable = false)
    private String deviceUid;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}