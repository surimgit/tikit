package com.tickit.backend.common.security;

import org.springframework.core.convert.converter.Converter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/**
 * JWT -> Spring Security Authentication 변환기(권한 매핑 포함).
 *
 * <p>Spring Security OAuth2 Resource Server는 access token(JWT)을 검증한 뒤
 * {@link Jwt} 객체를 생성한다. 이 변환기는 JWT의 클레임을 읽어
 * {@link GrantedAuthority} 목록을 구성하고,
 * 최종적으로 {@link JwtAuthenticationToken}을 생성한다.</p>
 *
 * <h2>권한(ROLE) 매핑 규칙</h2>
 * <ul>
 *   <li>JWT 클레임 {@code roles}를 권한 소스로 사용한다.</li>
 *   <li>{@code roles}는 문자열 컬렉션 형태를 기대한다. 예: {@code ["USER","ADMIN"]}</li>
 *   <li>각 role 값은 {@code ROLE_} prefix를 강제한다. (없으면 자동으로 붙임)</li>
 * </ul>
 *
 * <h2>동작 특성</h2>
 * <ul>
 *   <li>{@code roles} 클레임이 없거나 타입이 다르면 빈 권한 목록을 반환한다.</li>
 *   <li>즉, 인증(authentication)은 성공할 수 있어도 인가(authorization)는 실패할 수 있다.</li>
 * </ul>
 *
 * <h2>사용 위치</h2>
 * <p>{@code SecurityConfig}의 resource server 설정에서 다음과 같이 연결된다.</p>
 * <pre>
 * .oauth2ResourceServer(oauth2 ->
 *     oauth2.jwt(jwt -> jwt.jwtAuthenticationConverter(jwtRoleAuthenticationConverter))
 * )
 * </pre>
 */
@Component
public class JwtRoleAuthenticationConverter implements Converter<Jwt, AbstractAuthenticationToken> {

    /**
     * Jwt -> Authentication 변환.
     *
     * <p>JWT의 {@code sub} 값을 principal name으로 사용하며,
     * {@code roles} 클레임으로부터 {@link GrantedAuthority}를 구성한다.</p>
     *
     * @param jwt 검증이 완료된 Jwt
     * @return 권한이 포함된 JwtAuthenticationToken
     */
    @Override
    public AbstractAuthenticationToken convert(Jwt jwt) {
        Collection<GrantedAuthority> authorities = extractAuthorities(jwt);
        return new JwtAuthenticationToken(jwt, authorities, jwt.getSubject());
    }

    /**
     * JWT의 {@code roles} 클레임을 Spring Security 권한으로 변환한다.
     *
     * <p>{@code roles}는 컬렉션 타입을 기대하며, 각 값은 문자열로 변환되어 사용된다.</p>
     *
     * @param jwt 검증이 완료된 Jwt
     * @return GrantedAuthority 컬렉션 (없으면 빈 리스트)
     */
    private Collection<GrantedAuthority> extractAuthorities(Jwt jwt) {
        Object rolesObj = jwt.getClaims().get("roles");
        if (!(rolesObj instanceof Collection<?> roles)) {
            return List.of();
        }
        return roles.stream()
                .filter(Objects::nonNull)
                .map(Object::toString)
                .map(r -> r.startsWith("ROLE_") ? r : "ROLE_" + r)
                .map(SimpleGrantedAuthority::new)
                .collect(Collectors.toUnmodifiableList());
    }
}
