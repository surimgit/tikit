package com.tikit.backend.domain.domain.auth.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.security.RefreshTokenStore;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.UUID;

/**
 * 토큰 발급/재발급 서비스.
 *
 * <h2>정책</h2>
 * <ul>
 *   <li>Access Token: JWT(HMAC) 기반, stateless 검증 전제</li>
 *   <li>Refresh Token: 저장소({@link RefreshTokenStore})에 저장, rotate 전략 적용</li>
 * </ul>
 *
 * <p>Refresh 저장소는 DB/Redis로 교체 가능하며, 본 서비스는 {@link RefreshTokenStore}에만 의존한다.</p>
 */
@Service
@RequiredArgsConstructor
public class TokenService {

    private final JwtEncoder jwtEncoder;
    private final RefreshTokenStore refreshTokenStore;
    private final UserRepository userRepository;

    @Value("${jwt.access-minutes:30}")
    private long accessMinutes;

    @Value("${jwt.refresh-days:14}")
    private long refreshDays;

    /**
     * 최초 토큰 발급(로그인/회원가입 성공 시 사용).
     *
     * <p>Rotate 정책: userId 기준으로 기존 refresh를 모두 삭제하고 새 refresh를 저장한다.</p>
     *
     * @param user 로그인 완료된 사용자
     * @return access/refresh 토큰 쌍
     */
    @Transactional
    public TokenPair issue(User user) {
        if (user == null || user.getUserId() == null || user.getLoginId() == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "TOKEN_ISSUE_INVALID_USER");
        }

        // rotate: 기존 refresh 제거
        refreshTokenStore.deleteByUserId(user.getUserId());

        String access = createAccessToken(user.getUserId(), user.getLoginId());
        String refresh = UUID.randomUUID() + "." + UUID.randomUUID();
        LocalDateTime expiresAt = LocalDateTime.now().plusDays(refreshDays);

        refreshTokenStore.save(user.getUserId(), refresh, expiresAt);

        return new TokenPair(access, refresh, accessMinutes * 60, refreshDays * 24 * 60 * 60);
    }

    /**
     * Refresh Token으로 토큰 재발급(rotate).
     *
     * @param refreshToken refresh token 문자열
     * @return 새 access/refresh 토큰 쌍
     * @throws ApiException refresh token이 무효/만료/폐기되면 {@code ERR_UNAUTHORIZED}
     */
    @Transactional
    public TokenPair refresh(String refreshToken) {
        if (refreshToken == null || refreshToken.isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "refreshToken", "required");
        }

        RefreshTokenStore.StoredRefreshToken rt = refreshTokenStore.findByToken(refreshToken)
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_UNAUTHORIZED, "INVALID_REFRESH"));

        if (rt.revoked()) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "REVOKED_REFRESH");
        }
        if (rt.expiredAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "EXPIRED_REFRESH");
        }

        User user = userRepository.findById(rt.userId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_UNAUTHORIZED, "REFRESH_USER_NOT_FOUND"));

        refreshTokenStore.deleteByUserId(user.getUserId());
        return issue(user);
    }

    /**
     * 로그아웃.
     *
     * <p>userId 기준으로 모든 refresh token을 삭제한다.</p>
     */
    @Transactional
    public void logout(Long userId) {
        if (userId == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "LOGOUT_INVALID_USER");
        }
        refreshTokenStore.deleteByUserId(userId);
    }

    /**
     * Access Token(JWT) 생성.
     *
     * <p>sub(subject)는 userId 문자열로 설정한다.</p>
     * <p>주의: roles 클레임을 사용해 인가(hasRole)를 할 거면 여기서 roles를 넣어야 한다.</p>
     */
    private String createAccessToken(Long userId, String loginId) {
        Instant now = Instant.now();
        Instant exp = now.plusSeconds(accessMinutes * 60);

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuedAt(now)
                .expiresAt(exp)
                .subject(String.valueOf(userId))
                .claim("loginId", loginId)
                .build();

        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }

    /**
     * 내부 토큰 쌍 DTO(서비스 내부 표준).
     *
     * @param accessToken access token(JWT)
     * @param refreshToken refresh token
     */
    public record TokenPair(String accessToken, String refreshToken, long accessTokenExpiresIn, long refreshTokenExpiresIn) {}
}
