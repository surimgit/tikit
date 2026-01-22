package com.tikit.backend.domain.domain.auth.repository;

import com.tikit.backend.common.security.RefreshTokenStore;
import com.tikit.backend.domain.auth.entity.RefreshToken;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * RefreshToken JPA Repository (구현체 전용).
 *
 * <p>본 Repository는 Refresh Token을 RDB(JPA)에 저장하는
 * 구현체에서만 사용된다.</p>
 *
 * <p>비즈니스 로직(TokenService)은 이 Repository를 직접 의존하지 않고,
 * {@link RefreshTokenStore}
 * 추상화를 통해 접근해야 한다.</p>
 *
 * <p>추후 Redis 기반 Refresh Token 저장소로 교체될 경우,
 * 본 Repository 및 엔티티({@link RefreshToken})는
 * 제거 또는 미사용 대상이 된다.</p>
 */
public interface RefreshTokenRepository extends JpaRepository<RefreshToken, Long> {

    /**
     * refresh token 문자열로 엔티티 조회.
     *
     * <p>토큰 재발급(refresh) 시 유효성 검증을 위해 사용된다.</p>
     *
     * @param token refresh token 문자열
     * @return RefreshToken 엔티티(Optional)
     */
    Optional<RefreshToken> findByToken(String token);

    /**
     * 사용자 단위로 Refresh Token 전체 삭제.
     *
     * <p>Rotate 전략 전제:
     * 새 refresh 발급 전, 기존 refresh를 모두 제거한다.</p>
     *
     * @param userId 사용자 ID
     */
    void deleteByUser_UserId(Long userId);
}
