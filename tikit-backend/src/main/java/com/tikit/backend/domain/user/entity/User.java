package com.tikit.backend.domain.user.entity;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

/**
 * 사용자(User) 엔티티.
 *
 * <p>앱 로그인/프로필/설정의 단일 진실 소스.</p>
 * <ul>
 *   <li>대표(메인) 명함은 mainCardId로 관리한다.</li>
 *   <li>FCM 토큰 및 device UUID는 모바일 환경용 필드다.</li>
 *   <li>createdAt/updatedAt은 감사(Audit) 추적용이다.</li>
 * </ul>
 */
@Entity
@EntityListeners(AuditingEntityListener.class)
@Table(name = "users")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Schema(name = "User",description = "유저 엔티티")
public class User {

    /**
     * 사용자 고유 식별자(PK).
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_id")
    private Long userId;

    /**
     * 로그인 ID.
     *
     * <p>사용자 로그인 시 사용하는 고유 식별자이며,
     * 시스템 전체에서 유니크하다.</p>
     */
    @Column(name = "login_id", length = 50, unique = true, nullable = false)
    private String loginId;

    /**
     * 비밀번호 해시 값.
     *
     * <p>평문 비밀번호는 절대 저장하지 않는다.
     * BCrypt 등 단방향 해시 결과만 저장한다.</p>
     */
    @Column(name = "password", length = 255, nullable = false)
    private String password;

    /**
     * 사용자 이름(표시용).
     */
    @Column(name = "name", nullable = false, length = 50)
    private String name;

    /**
     * 이메일 주소.
     *
     * <p>선택값이며, 필요 시 유니크 제약을 통해
     * 이메일 기반 로그인/알림 기능으로 확장 가능하다.</p>
     */
    @Column(name = "email", length = 100, unique = true)
    private String email;

    /**
     * 전화번호.
     *
     * <p>선택값이며, SMS 인증 또는 2차 인증 수단으로
     * 확장 가능하다.</p>
     */
    @Column(name = "phone_number", length = 20, unique = true)
    private String phoneNumber;

    /**
     * 로그인 제공자.
     *
     * <p>예: GENERAL, KAKAO, GOOGLE 등</p>
     *
     * <p>초기에는 문자열로 관리하며,
     * 필요 시 Enum 매핑 또는 별도 인증 테이블로 분리 가능하다.</p>
     */
    @Column(name = "provider", length = 20)
    private String provider;

    /**
     * FCM 토큰.
     *
     * <p>모바일 푸시 알림 전송에 사용된다.</p>
     *
     * <p>디바이스 변경 시 갱신될 수 있다.</p>
     */
    @Column(name = "fcm_token", length = 255)
    private String fcmToken;

    /**
     * 디바이스 UUID.
     *
     * <p>동일 사용자 다중 디바이스 구분,
     * Refresh Token 관리, 보안 로그 등에 활용 가능하다.</p>
     */
    @Column(name = "device_uuid", length = 100)
    private String deviceUuid;

    /**
     * 프로필 이미지 URL.
     */
    @Column(name = "profile_image_url", length = 512)
    private String profileImageUrl;

    /**
     * 앱 시작 시 기본으로 보여줄 대표(메인) 명함 ID.
     */
    @Column(name = "main_card_id")
    private Long mainCardId;

    /**
     * 관리자 여부.
     *
     * <p>true일 경우 ROLE_ADMIN 권한을 부여한다.</p>
     *
     * <p>초기 단순화를 위해 Boolean으로 관리하며,
     * 권한 체계 확장 시 Role 기반 구조로 전환 가능하다.</p>
     */
    @Column(name = "is_admin", nullable = false)
    private boolean isAdmin;

    /**
     * 계정 생성 시각.
     */
    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /**
     * 계정 정보 최종 수정 시각.
     */
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /**
     * user Name 변경
     * */
    public void changeName(String name) {
        this.name = name;
    }

    /**
     * user PhoneNumber 변경
     * */
    public void changePhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    /**
     * user changeDeviceUUID 변경
     * */
    public void changeDeviceUuid(String deviceUuid) {
        this.deviceUuid = deviceUuid;
    }

    /**
     * 프로필 이미지 URL 변경.
     */
    public void changeProfileImageUrl(String profileImageUrl) {
        this.profileImageUrl = profileImageUrl;
    }

    /**
     * 비밀번호 변경.
     */
    public void changePassword(String encodedPassword) {
        this.password = encodedPassword;
    }
    /**
     * FCM 토큰 변경.
     */
    public void changeFcmToken(String fcmToken) {
        this.fcmToken = fcmToken;
    }

    /**
     * 대표(메인) 명함 변경.
     */
    public void changeMainCardId(Long mainCardId) {
        this.mainCardId = mainCardId;
    }

    /**
     * 테스트 전용 User 생성.
     *
     * <p>nullable=false 컬럼(loginId, password, name, isAdmin)을 만족하도록 기본값을 채운다.</p>
     */
    public static User createTestUser(String loginId, String name) {
        return User.builder()
                .loginId(loginId)
                .password("{noop}test-password") // 테스트용 더미(실서비스에선 절대 이런 값 저장 금지)
                .name(name)
                .provider("GENERAL")
                .isAdmin(false)
                .build();
    }
}
