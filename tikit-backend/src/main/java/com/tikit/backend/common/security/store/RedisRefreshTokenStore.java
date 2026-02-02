package com.tikit.backend.common.security.store;

import com.tikit.backend.common.security.RefreshTokenStore;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Primary;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Repository;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Optional;
import java.util.concurrent.TimeUnit;

@Primary
@Repository
@RequiredArgsConstructor
public class RedisRefreshTokenStore implements RefreshTokenStore {

    private final RedisTemplate<String, Object> redisTemplate;
    private final StringRedisTemplate stringRedisTemplate;

    private static final String KEY_PREFIX = "refresh_token:";
    private static final String USER_PREFIX = "user:rt:";

    @Override
    public void deleteByUserId(Long userId) {
        String userKey = USER_PREFIX + userId;
        stringRedisTemplate.execute(
                DELETE_BY_USER_SCRIPT,
                Collections.singletonList(userKey),
                KEY_PREFIX
        );
    }

    //원자성 보존을 위하여 수정
    public void save(Long userId, String token, LocalDateTime expiredAt) {
        long ttlSeconds = Duration.between(LocalDateTime.now(), expiredAt).getSeconds();
        if(ttlSeconds <= 0) {
            return;
        }

        String userKey = USER_PREFIX + userId;
        String newTokenKey = KEY_PREFIX + token;

        stringRedisTemplate.execute(
                ROTATE_SCRIPT,
                Collections.singletonList(userKey),
                KEY_PREFIX,
                newTokenKey,
                String.valueOf(userId),
                String.valueOf(ttlSeconds)
        );
    }

    //만료 기준이 +30초라서 수정
    public Optional<StoredRefreshToken> findByToken(String token) {
        String tokenKey = KEY_PREFIX + token;
        Object userId = redisTemplate.opsForValue().get(tokenKey);
        if (userId == null) {
            return Optional.empty();
        }

        //userId -> token이 현재 token과 일치하는지 확인
        String userKey = USER_PREFIX + userId;
        Object currentToken = redisTemplate.opsForValue().get(userKey);
        if(currentToken == null || !token.equals(currentToken.toString())){
            return Optional.of(new StoredRefreshToken(Long.parseLong(userId.toString()), true, LocalDateTime.now()));
        }

        long ttl = redisTemplate.getExpire(tokenKey, TimeUnit.SECONDS);
        if(ttl <= 0){
            return Optional.empty();
        }
        LocalDateTime expiredAt = LocalDateTime.now().plusSeconds(ttl);

        return Optional.of(new StoredRefreshToken(Long.parseLong(userId.toString()), false, expiredAt));
    }

    //userId 기준으로 두 키를 삭제할 Script
    private static final DefaultRedisScript<Long> DELETE_BY_USER_SCRIPT =
            new DefaultRedisScript<>(
                    """
                    local userKey = KEYS[1]
                    local tokenPrefix = ARGV[1]
                    local oldToken = redis.call('get', userKey)
                    if oldToken then
                        redis.call('DEL', tokenPrefix .. oldToken)
                    end
                    redis.call('DEL', userKey)
                    return 1
                    """,
                    Long.class
    );

    //refresh 회전 : 기존 토큰 제거 + 새 토큰 저장을 원자적으로 수행 (다른 수행이 사이에 끼여있지 않고 한번에 수행)
    private static final DefaultRedisScript<Long> ROTATE_SCRIPT =
            new DefaultRedisScript<>(
                    """
                    local userKey = KEYS[1]
                    local oldTokenKeyPrefix = ARGV[1]
                    local newTokenKey = ARGV[2]
                    local userId = ARGV[3]
                    local ttl = tonumber(ARGV[4])
                    
                    local oldToken = redis.call('GET', userKey)
                    if oldToken then
                        redis.call('DEL', oldTokenKeyPrefix .. oldToken)
                    end
                    
                    redis.call('SET', newTokenKey, userId, 'EX', ttl)
                    redis.call('SET', userKey, string.sub(newTokenKey, #oldTokenKeyPrefix + 1), 'EX', ttl)
                    return 1
                    """,
                    Long.class
    );
}