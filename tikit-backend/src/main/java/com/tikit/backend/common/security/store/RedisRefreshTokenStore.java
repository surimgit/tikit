package com.tikit.backend.common.security.store;

import com.tikit.backend.common.security.RefreshTokenStore;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Primary
@Repository
@RequiredArgsConstructor
public class RedisRefreshTokenStore implements RefreshTokenStore {

    private final RedisTemplate<String, Object> redisTemplate;

    private static final String KEY_PREFIX = "refresh_token:";
    private static final String USER_PREFIX = "user:rt:";

    @Override
    public void deleteByUserId(Long userId) {
        String oldToken = (String) redisTemplate.opsForValue().get(USER_PREFIX + userId);

        if( oldToken != null ) {
            redisTemplate.delete(KEY_PREFIX + oldToken);
        }

        redisTemplate.delete(USER_PREFIX + userId);
    }

    public void save(Long userId, String token, LocalDateTime expiredAt) {
        long ttlSeconds = Duration.between(LocalDateTime.now(), expiredAt).getSeconds();
        if(ttlSeconds <= 0) {
            return;
        }

        redisTemplate.opsForValue().set(KEY_PREFIX + token, String.valueOf(userId), ttlSeconds, TimeUnit.SECONDS);
        redisTemplate.opsForValue().set(USER_PREFIX + userId, token, ttlSeconds, TimeUnit.SECONDS);
    }

    public Optional<StoredRefreshToken> findByToken(String token) {
        Object userId = redisTemplate.opsForValue().get(KEY_PREFIX + token);

        if(userId == null) {
            return Optional.empty();
        }

        return Optional.of(new StoredRefreshToken(Long.parseLong(userId.toString()), false, LocalDateTime.now().plusSeconds(30)));
    }
}