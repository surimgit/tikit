package com.tikit.backend.common.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Spring Security 설정(인증/인가 정책).
 *
 * <p>REST API 서버의 보안 기본값을 정의한다. 본 프로젝트는 세션을 사용하지 않고,
 * 요청마다 access JWT를 검증하는 stateless 구조를 전제로 한다.</p>
 *
 * <h2>핵심 정책</h2>
 * <ul>
 *   <li><b>Stateless</b>: 세션을 사용하지 않으며, 요청마다 JWT(access token)로 인증한다.</li>
 *   <li><b>CSRF 비활성화</b>: 세션 기반이 아닌 API 서버이므로 CSRF 보호를 사용하지 않는다.</li>
 *   <li><b>Role 기반 인가</b>: URL 패턴 단위로 공개/인증/관리자 권한을 구분한다.</li>
 * </ul>
 *
 * <h2>인가(Authorization) 매트릭스</h2>
 * <ul>
 *   <li><b>Public</b>
 *     <ul>
 *       <li>{@code GET /api/&#42;/health/&#42;&#42;}</li>
 *       <li>{@code POST /api/v1/auth/login}, {@code /api/v1/auth/signup}, {@code /api/v1/auth/refresh}</li>
 *       <li>Swagger(개발용): {@code /swagger-ui/&#42;&#42;}, {@code /v3/api-docs/&#42;&#42;}</li>
 *     </ul>
 *   </li>
 *   <li><b>Admin only</b>: {@code /api/v1/admin/&#42;&#42;} → {@code ROLE_ADMIN}</li>
 *   <li><b>Authenticated</b>: {@code /api/v1/&#42;&#42;} → 유효한 access JWT 필요</li>
 *   <li><b>Fallback</b>: 그 외 모든 요청 차단</li>
 * </ul>
 *
 * <h2>JWT 권한(ROLE) 매핑</h2>
 * <p>Resource Server가 JWT를 검증한 뒤,
 * {@link JwtRoleAuthenticationConverter}가 {@code roles} 클레임을 읽어
 * {@code ROLE_} prefix가 붙은 {@code GrantedAuthority}로 변환한다.</p>
 *
 * <p><b>주의:</b> Swagger 경로를 운영에 열어두면 보안 리스크가 커진다.
 * 운영에서는 프로필 기반으로 Swagger permitAll을 제거하거나 springdoc을 비활성화하는 것을 권장한다.</p>
 */
@Configuration
public class SecurityConfig {

    /**
     * 보안 필터 체인 등록.
     *
     * <p>요청 인가 규칙을 구성하고, OAuth2 Resource Server(JWT 검증)와
     * 권한 매핑 컨버터({@link JwtRoleAuthenticationConverter})를 연결한다.</p>
     *
     * @param http HttpSecurity
     * @param jwtAuthenticationConverter JWT roles -> ROLE_* 권한 변환기
     * @return SecurityFilterChain
     */
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http,
                                    JwtRoleAuthenticationConverter jwtAuthenticationConverter) throws Exception {
        http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // public
                        .requestMatchers("/api/*/health/**").permitAll()
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/auth/login",
                                "/api/v1/auth/signup",
                                "/api/v1/auth/refresh",
                                "/api/v1/auth/find-id",
                                "/api/v1/auth/password/reset",
                                "/api/v1/auth/oauth/kakao/token"
                        ).permitAll()
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/auth/oauth/kakao",
                                "/api/v1/auth/oauth/kakao/callback"
                        ).permitAll()
                        // swagger (dev only 권장)
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**","/swagger-ui.html","/api-docs/**").permitAll()

                        // admin
                        .requestMatchers("/api/v1/admin/**").hasRole("ADMIN")

                        // authenticated user
                        .requestMatchers("/api/v1/**").authenticated()

                        // fallback
                        .anyRequest().denyAll()
                )
                .oauth2ResourceServer(oauth2 -> oauth2
                        .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                );

        return http.build();
    }

    /**
     * 비밀번호 해시 인코더(BCrypt).
     *
     * <p>비밀번호 기반 로그인/회원가입(또는 관리자 계정)에서 사용한다.
     * 평문 비밀번호는 절대 저장하지 않는다.</p>
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}