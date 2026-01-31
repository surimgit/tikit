package com.tikit.backend.domain.pass.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.dto.PassTicketPayload;
import com.tikit.backend.domain.pass.dto.PassTokenPayload;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.TimeUnit;

import static com.tikit.backend.domain.pass.service.PassService.MAX_TOKEN_TTL;

/**
 * 출입권 Redis 저장/조회 서비스
 *
 * <p>
 *     티켓은 단기(30분) 보관
 * </p>
 * */
@Service
@RequiredArgsConstructor
public class PassRedisService {

    private static final String TICKET_PREFIX = "pass:ticket:";
    private static final String TOKEN_PREFIX = "pass:token:";
    private static final String GROUP_SET_PREFIX = "pass:group:";


    private final StringRedisTemplate stringRedisTemplate;
    private final ObjectMapper objectMapper;

    /**
     * 티켓 발급 후 Redis 저장
     *
     * @param payload 티켓 페이로드
     * @param ttl     티켓 TTL
     * @return 발급된 ticketId
     *
     */
    public String issueTicket(PassTicketPayload payload, Duration ttl) {
        if (payload == null || ttl == null || ttl.isZero() || ttl.isNegative()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "ticket", "invalid");
        }

        String ticketId = UUID.randomUUID().toString().replace("-", "");
        LocalDateTime expiresAt = LocalDateTime.now().plusSeconds(ttl.getSeconds());
        PassTicketPayload stored = new PassTicketPayload(
                payload.issuerUserId(),
                payload.cardId(),
                payload.groupId(),
                payload.startAt(),
                payload.endAt(),
                payload.isMaster(),
                expiresAt
        );

        String key = TICKET_PREFIX + ticketId;
        stringRedisTemplate.opsForValue().set(key, writeJson(stored), ttl);
        return ticketId;
    }

    /**
     * 티켓을 1회성으로 rate시켜준다.
     *
     * @param ticketId 티켓 ID
     * @return 티켓 페이로드(없으면 empty)
     * */
    public Optional<PassTicketPayload> consumeTicket(String ticketId) {
        if(ticketId == null || ticketId.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"ticketId","empty");
        }

        String key = TICKET_PREFIX + ticketId;
        String json = stringRedisTemplate.opsForValue().get(key);
        if(json == null){
            return Optional.empty();
        }

        stringRedisTemplate.delete(key);
        return Optional.of(readJson(json, PassTicketPayload.class));
    }

    /**
     * 출입 토큰 저장
     * @param nfcUuid  출입 토큰 원문
     * @param payload 토큰 페이로드
     * @return 저장된 토큰 원문
     * */
    public String storeToken(String nfcUuid, PassTokenPayload payload) {
        if(nfcUuid == null || nfcUuid.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"nfcUuid","empty");
        }
        if(payload == null || payload.endAt() == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"payload","empty");
        }

        Duration ttl = Duration.between(LocalDateTime.now(), payload.endAt());
        if(ttl.isZero() || ttl.isNegative()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"payload","expired");
        }
        if(ttl.compareTo(MAX_TOKEN_TTL)>0){
            ttl = MAX_TOKEN_TTL;
        }

        String tokenHash = sha256Hex(nfcUuid);
        String key = TOKEN_PREFIX + tokenHash;
        stringRedisTemplate.opsForValue().set(key, writeJson(payload), ttl);

        String groupKey = GROUP_SET_PREFIX + payload.groupId();
        stringRedisTemplate.opsForSet().add(groupKey, tokenHash);
        extendGroupTtlIfLonger(groupKey,ttl);

        return nfcUuid;
    }

    /**
     * 출입 토큰 조회
     * @param nfcUuid 출입 토큰 원문
     * @return 토큰 페이로드(없으면 empty)
     * */
    public Optional<PassTokenPayload> findToken(String nfcUuid) {
        if(nfcUuid == null || nfcUuid.isBlank()){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"nfcUuid","empty");
        }

        String tokenHash = sha256Hex(nfcUuid);
        String key = TOKEN_PREFIX + tokenHash;
        String json = stringRedisTemplate.opsForValue().get(key);
        if(json == null){
            return Optional.empty();
        }
        return Optional.of(readJson(json, PassTokenPayload.class));
    }

    /**
     * 특정 토큰 폐기
     *
     * @param nfcUuid 출입 토큰 원문
     * */
    public void revokeToken(String nfcUuid) {
        Optional<PassTokenPayload> payloadOpt = findToken(nfcUuid);
        if(payloadOpt.isEmpty()){
            return;
        }

        String tokenHash = sha256Hex(nfcUuid);
        stringRedisTemplate.delete(TOKEN_PREFIX + tokenHash);

        PassTokenPayload payload = payloadOpt.get();
        String groupKey = GROUP_SET_PREFIX + payload.groupId();
        stringRedisTemplate.opsForSet().remove(groupKey, tokenHash);
    }

    /**
     * 그룹 단위 토큰 폐기
     *
     * @param  groupId 그룹 ID
     * @return 폐기된 토큰 수
     * */
    public long revokeGroupTokens(Long groupId){
        if(groupId == null){
            throw new ApiException(ErrorCode.ERR_VALIDATION,"groupId","null");
        }

        String groupKey = GROUP_SET_PREFIX + groupId;
        Set<String> tokenHashes = stringRedisTemplate.opsForSet().members(groupKey);
        if(tokenHashes == null || tokenHashes.isEmpty()){
            return 0;
        }

        for(String tokenHash : tokenHashes){
            stringRedisTemplate.delete(TOKEN_PREFIX + tokenHash);
        }
        stringRedisTemplate.delete(groupKey);
        return tokenHashes.size();
    }

    /* 내부 메서드 */

    private void extendGroupTtlIfLonger(String groupKey, Duration newTtl) {
        long currentTtl = stringRedisTemplate.getExpire(groupKey, TimeUnit.SECONDS);
        long newSeconds = newTtl.getSeconds();
        if (currentTtl < 0 || newSeconds > currentTtl) {
            stringRedisTemplate.expire(groupKey, newSeconds, TimeUnit.SECONDS);
        }
    }

    //Json으로 쓰기
    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "redis", "serialize_fail", e);
        }
    }

    //Json 읽기
    private <T > T readJson(String json, Class < T > type) {
        try {
            return objectMapper.readValue(json, type);
        } catch (JsonProcessingException e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "redis", "deserialize_fail", e);
        }
    }

    /**
     * SHA-256 해시 문자열 생성.
     */
    private String sha256Hex (String raw){
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] bytes = digest.digest(raw.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder(bytes.length * 2);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "hash", "sha256_fail", e);
        }
    }
}
