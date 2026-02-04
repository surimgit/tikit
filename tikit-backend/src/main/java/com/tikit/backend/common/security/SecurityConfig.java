package com.tikit.backend.common.security;

import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.web.filter.CorsFilter;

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
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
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
                                "/api/v1/auth/password/reset",
                                "/api/v1/auth/oauth/kakao/token",
                                "/api/v1/images/**"
                        ).permitAll()
                        .requestMatchers(
                                HttpMethod.GET,
                                "/api/v1/auth/oauth/kakao",
                                "/api/v1/auth/oauth/kakao/callback"
                        ).permitAll()
                        //NFC 기기
                        .requestMatchers(
                                HttpMethod.POST,
                                "/api/v1/devices/provision",
                                "/api/v1/pass/verify"
                        ).permitAll()
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**", "/api-docs/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()

                        // 채팅
                        .requestMatchers(
                                "/chat.html",          // 채팅 테스트 페이지
                                "/ws-stomp/**",
                                "/favicon.ico"         // 아이콘
                        ).permitAll()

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

    //김민종이 지울거
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.addAllowedOriginPattern("*"); // 모든 출처 허용
        configuration.addAllowedMethod("*");        // GET, POST, PUT 다 허용
        configuration.addAllowedHeader("*");        // 모든 헤더 허용
        configuration.setAllowCredentials(true);    // 자격 증명 허용 (중요!)

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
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

    @Bean
    public FilterRegistrationBean<CorsFilter> corsFilter() {
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowCredentials(true);
        config.addAllowedOriginPattern("*"); // 모든 출처 허용 (null 포함)
        config.addAllowedHeader("*");
        config.addAllowedMethod("*");
        source.registerCorsConfiguration("/**", config);

        // 🔥 핵심: 시큐리티 필터보다 먼저 실행되도록 1순위로 등록!
        FilterRegistrationBean<CorsFilter> bean = new FilterRegistrationBean<>(new CorsFilter(source));
        bean.setOrder(Ordered.HIGHEST_PRECEDENCE);
        return bean;
    }
}