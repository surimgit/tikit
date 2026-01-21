package com.tickit.backend.common.security.store;

import com.tickit.backend.common.security.RefreshTokenStore;
import com.tickit.backend.domain.auth.entity.RefreshToken;
import com.tickit.backend.domain.auth.repository.RefreshTokenRepository;
import com.tickit.backend.domain.user.entity.User;
import com.tickit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * RefreshTokenStore의 JPA 구현체.
 *
 * <p>Refresh Token을 RDB(JPA)로 저장/조회/폐기한다.</p>
 *
 * <p>주의: TokenService는 이 구현체를 직접 참조하지 않고,
 * {@link RefreshTokenStore} 인터페이스만 의존해야 한다.</p>
 */
@Component
@Primary
@RequiredArgsConstructor
public class JpaRefreshTokenStore implements RefreshTokenStore {

    private final RefreshTokenRepository refreshTokenRepository;
    private final UserRepository userRepository;

    @Override
    public void deleteByUserId(Long userId) {
        refreshTokenRepository.deleteByUser_UserId(userId);
    }

    @Override
    public void save(Long userId, String token, LocalDateTime expiredAt) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("REFRESH_SAVE_USER_NOT_FOUND: " + userId));

        refreshTokenRepository.save(
                RefreshToken.builder()
                        .user(user)
                        .token(token)
                        .expiredAt(expiredAt)
                        .revoked(false)
                        .build()
        );
    }

    @Override
    public Optional<StoredRefreshToken> findByToken(String token) {
        return refreshTokenRepository.findByToken(token)
                .map(rt -> new StoredRefreshToken(
                        rt.getUser().getUserId(),
                        rt.isRevoked(),
                        rt.getExpiredAt()
                ));
    }
}
