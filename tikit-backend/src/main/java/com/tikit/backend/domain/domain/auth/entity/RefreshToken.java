package com.tikit.backend.domain.domain.auth.entity;

import com.tikit.backend.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Refresh Token JPA 엔티티 (임시 저장소).
 *
 * <p>본 엔티티는 Refresh Token을 RDB에 저장하는 구현(JPA)에서만 사용된다.
 * TokenService는 저장소 추상화(RefreshTokenStore)에만 의존해야 하며,
 * 추후 Redis 도입 시 본 테이블/엔티티는 제거(또는 미사용)될 수 있다.</p>
 *
 * <h2>운영 정책</h2>
 * <ul>
 *   <li>token은 유니크(재사용 방지)하며, 조회 키로 사용된다.</li>
 *   <li>expiredAt 이전이면 만료로 간주된다.</li>
 *   <li>revoked=true면 즉시 무효 처리된다.</li>
 *   <li>Rotate 전략 사용 시 유저 단위로 기존 토큰을 삭제하고 새 토큰을 저장한다.</li>
 * </ul>
 */
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor(access = AccessLevel.PRIVATE)
@Builder
@Entity
@Table(
        name = "refresh_tokens",
        indexes = {
                @Index(name = "idx_refresh_tokens_user_id", columnList = "user_id"),
                @Index(name = "idx_refresh_tokens_expired_at", columnList = "expired_at")
        }
)
public class RefreshToken {

    /**
     * PK.
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /**
     * 토큰 소유 사용자.
     *
     * <p>Rotate 정책에서 유저 단위 삭제를 수행하므로 user_id 인덱스를 둔다.</p>
     */
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /**
     * Refresh token 원문.
     *
     * <p>유니크 제약을 두어 동일 토큰 재사용/중복 저장을 방지한다.</p>
     */
    @Column(nullable = false, unique = true, length = 500)
    private String token;

    /**
     * 만료 시각.
     */
    @Column(name = "expired_at", nullable = false)
    private LocalDateTime expiredAt;

    /**
     * 서버에 의해 폐기(revoke)되었는지 여부.
     *
     * <p>true이면 만료 여부와 관계없이 무효 처리한다.</p>
     */
    @Column(nullable = false)
    @Builder.Default
    private boolean revoked = false;

    /**
     * Refresh token을 폐기한다.
     */
    public void revoke() {
        this.revoked = true;
    }
}
