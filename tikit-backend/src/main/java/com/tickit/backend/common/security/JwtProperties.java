package com.tickit.backend.common.security;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

/**
 * JWT 관련 설정 프로퍼티 바인딩 클래스.
 *
 * <p>{@code application.properties} 또는 외부 환경 설정에 정의된
 * {@code jwt.*} 값을 타입 안전하게 바인딩하기 위해 사용된다.</p>
 *
 * <h2>역할</h2>
 * <ul>
 *   <li>JWT 비밀 키(secret) 관리</li>
 *   <li>Access Token 만료 시간 설정</li>
 *   <li>Refresh Token 만료 기간 설정</li>
 * </ul>
 *
 * <h2>설정 예시</h2>
 * <pre>
 * jwt.secret=change-this-secret
 * jwt.access-minutes=15
 * jwt.refresh-days=14
 * </pre>
 *
 * <h2>주의 사항</h2>
 * <ul>
 *   <li>{@code secret} 값은 반드시 외부 설정으로 관리한다 (하드코딩 금지)</li>
 *   <li>시간 단위가 서로 다르므로(minutes / days) 혼동하지 않도록 주의한다</li>
 * </ul>
 */
@Getter
@Setter
@Configuration
@ConfigurationProperties(prefix = "jwt")
public class JwtProperties {

    /**
     * JWT 서명에 사용할 비밀 키.
     *
     * <p>HS256(HMAC) 알고리즘 기반 서명에 사용되며,
     * 서버에서 토큰 생성 및 검증 시 동일한 키를 사용한다.</p>
     */
    private String secret;

    /**
     * Access Token 만료 시간 (분 단위).
     *
     * <p>Access Token은 stateless 방식으로 검증되므로,
     * 비교적 짧은 만료 시간을 권장한다.</p>
     *
     * <p>예: 15 → 15분</p>
     */
    private long accessMinutes;

    /**
     * Refresh Token 만료 기간 (일 단위).
     *
     * <p>로그인 유지 목적의 토큰으로,
     * Access Token보다 훨씬 긴 만료 기간을 가진다.</p>
     *
     * <p>예: 14 → 14일</p>
     */
    private long refreshDays;
}
