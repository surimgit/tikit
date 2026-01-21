package com.tickit.backend.common.security;

import java.time.LocalDateTime;
import java.util.Optional;

/**
 * Refresh Token 저장소 추상화(Port).
 *
 * <p>TokenService는 Refresh Token을 어디에 저장하는지(DB/JPA/Redis)를 몰라야 한다.
 * 이 인터페이스는 Refresh Token의 저장/조회/폐기 기능만 정의한다.</p>
 *
 * <h2>교체 전략</h2>
 * <ul>
 *   <li>현재: JPA 기반 구현체(JpaRefreshTokenStore)</li>
 *   <li>추후: Redis 기반 구현체(RedisRefreshTokenStore)로 치환</li>
 * </ul>
 *
 * <p>TokenService는 이 인터페이스만 의존하도록 유지한다.</p>
 */
public interface RefreshTokenStore {
    /**
     * 유저 단위로 Refresh Token을 모두 폐기한다.
     *
     * <p>Rotate 전략 전제: 새 refresh 발급 전, 기존 refresh를 제거/폐기한다.</p>
     *
     * @param userId 사용자 ID
     */
    void deleteByUserId(Long userId);

    /**
     * Refresh Token을 저장한다.
     *
     * @param userId 사용자 ID
     * @param token refresh token 문자열
     * @param expiredAt 만료 시각
     */
    void save(Long userId, String token, LocalDateTime expiredAt);

    /**
     * refresh token 문자열로 저장된 정보를 조회한다.
     *
     * @param token refresh token 문자열
     * @return 저장 정보(Optional). 없으면 Optional.empty()
     */
    Optional<StoredRefreshToken> findByToken(String token);

    /**
     * 저장소에서 읽어온 Refresh Token 최소 정보.
     *
     * <p>TokenService가 저장소 구현(DB/Redis)에 의존하지 않도록
     * 필요한 필드만 포함한다.</p>
     */
    record StoredRefreshToken(
            Long userId,
            boolean revoked,
            LocalDateTime expiredAt
    ) {}
}
