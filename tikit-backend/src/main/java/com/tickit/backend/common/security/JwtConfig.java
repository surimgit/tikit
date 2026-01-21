package com.tickit.backend.common.security;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;

import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;

/**
 * JWT 암호화/복호화 설정.
 *
 * <p>본 설정은 대칭키(HMAC, HS256) 기반 JWT를 사용하는 경우를 전제로 한다.</p>
 *
 * <h2>역할</h2>
 * <ul>
 *   <li>JWT 서명 검증용 {@link JwtDecoder} Bean 제공</li>
 *   <li>JWT 발급(서명)용 {@link JwtEncoder} Bean 제공</li>
 *   <li>공통 SecretKey를 단일 Bean으로 관리</li>
 * </ul>
 *
 * <h2>보안 정책</h2>
 * <ul>
 *   <li>알고리즘: HS256 (HMAC + SHA-256)</li>
 *   <li>서버 단독 검증 구조 (외부 JWK/JWKS 서버 사용 안 함)</li>
 *   <li>Access Token은 stateless 검증만 수행</li>
 * </ul>
 *
 * <h2>설정 값</h2>
 * <ul>
 *   <li>{@code jwt.secret}: HMAC 서명에 사용할 비밀 키</li>
 * </ul>
 *
 * <p><b>주의:</b> {@code jwt.secret} 값은 반드시 외부 설정(properties, env, secret manager 등)으로 관리하며,
 * 소스 코드에 하드코딩하지 않는다.</p>
 */
@Configuration
public class JwtConfig {

    /**
     * JWT 서명/검증에 사용할 대칭키(SecretKey) Bean.
     *
     * <p>HS256 알고리즘을 사용하므로, HmacSHA256 규격의 키를 생성한다.</p>
     *
     * @param secret application.properties 또는 환경 변수에 정의된 jwt.secret 값
     * @return JWT 서명/검증용 SecretKey
     */
    @Bean
    public SecretKey jwtSecretKey(@Value("${jwt.secret}") String secret) {
        return new SecretKeySpec(
                secret.getBytes(StandardCharsets.UTF_8),
                "HmacSHA256"
        );
    }

    /**
     * JWT 디코더 Bean.
     *
     * <p>Spring Security OAuth2 Resource Server에서
     * access token의 서명 및 만료(exp) 검증에 사용된다.</p>
     *
     * <p>DB 또는 Redis 조회 없이, 순수 서명 검증 기반(stateless)으로 동작한다.</p>
     *
     * @param jwtSecretKey JWT 서명/검증에 사용할 대칭키
     * @return JwtDecoder
     */
    @Bean
    public JwtDecoder jwtDecoder(SecretKey jwtSecretKey) {
        return NimbusJwtDecoder
                .withSecretKey(jwtSecretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
    }

    /**
     * JWT 인코더 Bean.
     *
     * <p>로그인 및 토큰 재발급 시 JWT를 생성(서명)하는 데 사용된다.</p>
     *
     * @param jwtSecretKey JWT 서명에 사용할 대칭키
     * @return JwtEncoder
     */
    @Bean
    public JwtEncoder jwtEncoder(SecretKey jwtSecretKey) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(jwtSecretKey));
    }
}
