package com.tikit.backend.domain.pass.device.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;

import java.time.LocalDateTime;

/**
 * NFC 기기 프로비저닝 임시 저장 엔티티.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Table(
        name = "nfc_device_provisions",
        uniqueConstraints = @UniqueConstraint(name = "uk_nfc_device_provisions_uid", columnNames = "device_uid")
)
@Schema(name = "NfcDeviceProvision", description = "NFC 기기 프로비저닝 임시 저장")
public class NfcDeviceProvision {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "provision_id")
    private Long provisionId;

    @Column(name = "device_uid", length = 100, nullable = false, unique = true)
    @Schema(description = "기기 고유 식별값", example = "ESP32-UID-XYZ")
    private String deviceUid;

    @Column(name = "auth_token_hash", length = 100, nullable = false)
    @Schema(description = "기기 인증 토큰 해시값")
    private String authTokenHash;

    @CreatedDate
    @Column(name = "issued_at", updatable = false)
    @Schema(description = "발급 시각", example = "2026-02-04T10:00:00")
    private LocalDateTime issuedAt;

    @Column(name = "expires_at")
    @Schema(description = "만료 시각", example = "2026-02-04T10:10:00")
    private LocalDateTime expiresAt;
}