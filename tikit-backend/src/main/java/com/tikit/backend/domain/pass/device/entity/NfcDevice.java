package com.tikit.backend.domain.pass.device.entity;

import com.tikit.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.CreatedDate;

import java.time.LocalDateTime;

/**
 * NFC 태깅 장비(게이트) 엔티티.
 *
 * <p>장비 인증 토큰은 DB에는 해시값으로 저장하는 것을 전제로 한다.</p>
 */
@Entity
@NoArgsConstructor(access = lombok.AccessLevel.PROTECTED)
@AllArgsConstructor(access = lombok.AccessLevel.PRIVATE)
@Builder
@Getter
@Schema(name = "NFCDevice", description = "NFC 태깅 장비")
@Table(
        name = "nfc_devices",
        indexes = {
                @Index(name = "idx_nfc_devices_owner",columnList = "owner_user_id")
        }
)
public class NfcDevice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "device_id")
    @Schema(description = "장비 ID", example = "1001")
    private Long deviceId;

    @Column(name = "name", length = 100, nullable = false)
    @Schema(description = "기기 이름", example = "기숙사 정문")
    private String name;

    @Column(name = "auth_token", length = 100, nullable = false, unique = true)
    @Schema(description = "장비 인증 토큰(해시값 저장)", example = "SHA256_HASH")
    private String authToken;

    @Column(name = "security_contact", length = 20)
    @Schema(description = "보안 담당자 연락처", example = "01012345678")
    private String securityContact;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_user_id", nullable = false)
    @Schema(description = "기기 소유자(등록자)")
    private User ownerUser;

    @Column(name = "device_uid", length = 100, nullable = false, unique = true)
    @Schema(description = "태깅 시 들어오는 고유 식별값", example = "DEVICE-UID-XYZ")
    private String deviceUid;

    @Column(name = "location_name", length = 100)
    @Schema(description = "기기 위치명", example = "본관 1층 로비")
    private String locationName;

    @Column(name = "location_addr", length = 255)
    @Schema(description = "기기 위치 주소", example = "부산광역시 ...")
    private String locationAddr;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    @Schema(description = "기기 상태", example = "ACTIVE")
    private NfcDeviceStatus status;

    @Column(name = "note", length = 255)
    @Schema(description = "장비 메모", example = "야간에는 출입 제한")
    private String note;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    @Schema(description = "등록 시각", example = "2026-01-31T12:00:00")
    private LocalDateTime createdAt;

    /**
     * 장비 상태 변경.
     */
    public void changeStatus(NfcDeviceStatus status) {
        this.status = status;
    }

    /**
     * 인증 토큰(해시값) 갱신.
     */
    public void changeAuthToken(String authToken) {
        this.authToken = authToken;
    }

    /**
     * 장비 위치 정보 변경.
     */
    public void changeLocation(String name, String addr) {
        this.locationName = name;
        this.locationAddr = addr;
    }

    /**
     * 장비 메모 변경.
     */
    public void changeNote(String note) {
        this.note = note;
    }
}
