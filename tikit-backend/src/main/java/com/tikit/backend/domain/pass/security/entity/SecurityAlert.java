package com.tikit.backend.domain.pass.security.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 보안 알림(보안 이벤트) 엔티티
 * */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "security_alerts")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "SecurityAlert", description = "보안 알림 이벤트")
public class SecurityAlert {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "alert_id")
    @Schema(description = "보안 알림 ID", example = "9001")
    private Long alertId;

    @Column(name = "owner_user_id", nullable = false)
    @Schema(description = "기기 소유자 ID", example = "1001")
    private Long ownerUserId;

    @Column(name = "device_id", nullable = false)
    @Schema(description = "기기 ID", example = "3001")
    private Long deviceId;

    @Column(name = "group_id", nullable = false)
    @Schema(description = "권한 그룹 ID", example = "2001")
    private Long groupId;

    @Column(name = "card_id")
    @Schema(description = "태깅된 명함 ID(없으면 null)", example = "5001")
    private Long cardId;

    @Column(name = "pass_owner_user_id")
    @Schema(description = "출입증(명함) 소유자 ID(없으면 null)", example = "1101")
    private Long passOwnerUserId;

    @Column(name = "nfc_uuid", length = 100)
    @Schema(description = "태깅된 출입 토큰 원문(nfcUuid)", example = "NFC-UUID-XYZ")
    private String nfcUuid;

    @Column(name = "device_uid", length = 100)
    @Schema(description = "기기 고유 식별값(deviceUid)", example = "DEVICE-UID-123")
    private String deviceUid;

    @Column(name = "device_name", length = 100)
    @Schema(description = "기기 이름", example = "기숙사 정문")
    private String deviceName;

    @Column(name = "location_name", length = 100)
    @Schema(description = "기기 위치명", example = "본관 1층")
    private String locationName;

    @Column(name = "revoked_count")
    @Schema(description = "폐기된 그룹 토큰 수", example = "12")
    private Long revokedCount;

    @Enumerated(EnumType.STRING)
    @Column(name = "severity", length = 20)
    @Schema(description = "보안 알림 심각도", example = "HIGH")
    private SecurityAlertSeverity severity;

    @Column(name = "title", length = 100, nullable = false)
    @Schema(description = "알림 제목", example = "보안 알림")
    private String title;

    @Column(name = "message", length = 255, nullable = false)
    @Schema(description = "알림 메시지", example = "허가되지 않은 기기 태깅 감지. 카드ID=5001, 기기=기숙사 정문, 위치=본관 1층, 폐기된그룹토큰=12")
    private String message;

    @Column(name = "related_url", length = 255)
    @Schema(description = "관련 URL", example = "/api/v1/security/alerts/9001")
    private String relatedUrl;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "발생 시각", example = "2026-02-01T09:10:00")
    private LocalDateTime createdAt;

    /**
     * 관련 URL 갱신.
     */
    public void changeRelatedUrl(String relatedUrl) {
        this.relatedUrl = relatedUrl;
    }

}
