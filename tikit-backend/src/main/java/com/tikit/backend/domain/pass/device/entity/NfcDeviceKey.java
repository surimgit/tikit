package com.tikit.backend.domain.pass.device.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;

import java.time.LocalDateTime;

/**
 * NFC 기기 공개키 레지스트리 엔티티.
 */
@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Table(
        name = "nfc_device_keys",
        uniqueConstraints = @UniqueConstraint(name = "uk_nfc_device_keys_uid", columnNames = "device_uid")
)
@Schema(name = "NfcDeviceKey", description = "NFC 기기 공개키 레지스트리")
public class NfcDeviceKey {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "key_id")
    private Long keyId;

    @Column(name = "device_uid", length = 100, nullable = false, unique = true)
    @Schema(description = "기기 고유 식별값", example = "ESP32-UID-XYZ")
    private String deviceUid;

    @Column(name = "public_key_pem", columnDefinition = "TEXT", nullable = false)
    @Schema(description = "기기 공개키(PEM)")
    private String publicKeyPem;

    @Column(name = "active", nullable = false)
    @Schema(description = "활성 여부", example = "true")
    private Boolean active;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "등록 시각", example = "2026-02-04T10:00:00")
    private LocalDateTime createdAt;
}