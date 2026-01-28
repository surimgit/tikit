package com.tikit.backend.domain.auth.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * Kakao OAuth 연동 서비스.
 *
 * <p>idToken 또는 accessToken으로 사용자 정보를 조회한다.</p>
 */
@Service
public class KakaoOAuthService {

    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${kakao.oidc.jwks-uri:https://kauth.kakao.com/.well-known/jwks.json}")
    private String jwksUri;

    @Value("${kakao.oidc.issuer:https://kauth.kakao.com}")
    private String issuer;

    @Value("${kakao.oidc.audience}")
    private String audience;

    @Value("${kakao.userinfo-url:https://kapi.kakao.com/v2/user/me}")
    private String userInfoUrl;

    /**
     * idToken으로 JWT 검증 후 사용자 정보 추출.
     */
    public KakaoUserInfo fetchUserInfoByIdToken(String idToken) {
        try {
            JwtDecoder decoder = NimbusJwtDecoder.withJwkSetUri(jwksUri).build();
            Jwt jwt = decoder.decode(idToken);

            // issuer/audience 검증
            if (jwt.getIssuer() == null || !issuer.equals(jwt.getIssuer().toString())) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_invalid_issuer");
            }
            if (jwt.getAudience() == null || !jwt.getAudience().contains(audience)) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_invalid_audience");
            }

            String kakaoId = jwt.getSubject();
            if (kakaoId == null || kakaoId.isBlank()) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_userinfo_missing");
            }

            String email = claimAsString(jwt.getClaims(), "email");
            String nickname = claimAsString(jwt.getClaims(), "nickname");
            if (nickname == null) {
                nickname = claimAsString(jwt.getClaims(), "name");
            }

            return new KakaoUserInfo(kakaoId, email, nickname);
        } catch (JwtException e) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_invalid_token");
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "kakao", "kakao_api_error");
        }
    }

    /**
     * accessToken으로 userinfo 조회.
     */
    public KakaoUserInfo fetchUserInfoByAccessToken(String accessToken) {
        return fetchUserInfo(userInfoUrl, accessToken);
    }

    private KakaoUserInfo fetchUserInfo(String url, String bearerToken) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(bearerToken);
            headers.setAccept(MediaType.parseMediaTypes("application/json"));

            HttpEntity<Void> entity = new HttpEntity<>(headers);
            ResponseEntity<Map> response = restTemplate.exchange(url, HttpMethod.GET, entity, Map.class);

            if (response.getStatusCode() != HttpStatus.OK || response.getBody() == null) {
                throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_invalid_token");
            }

            return fromUserInfo(response.getBody());

        } catch (RestClientResponseException e) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_invalid_token");
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "kakao", "kakao_api_error");
        }
    }

    private KakaoUserInfo fromUserInfo(Map body) {
        Object id = body.get("id");
        if (id == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_userinfo_missing");
        }

        String email = null;
        String nickname = null;

        Object kakaoAccount = body.get("kakao_account");
        if (kakaoAccount instanceof Map<?, ?> accountMap) {
            Object emailObj = accountMap.get("email");
            email = emailObj == null ? null : emailObj.toString();
        }

        Object properties = body.get("properties");
        if (properties instanceof Map<?, ?> propsMap) {
            Object nickObj = propsMap.get("nickname");
            nickname = nickObj == null ? null : nickObj.toString();
        }

        return new KakaoUserInfo(String.valueOf(id), email, nickname);
    }

    private String claimAsString(Map<String, Object> claims, String key) {
        Object v = claims.get(key);
        return v == null ? null : v.toString();
    }

    /**
     * 카카오 사용자 정보 DTO.
     */
    public record KakaoUserInfo(String kakaoId, String email, String name) {}

    /**
     * 카카오 authorize URL 생성 - 미구현 예정
     */
    public String buildAuthorizeUrl(String redirectUri, String state, String scope, String prompt) {
        // TODO: client_id/redirect_uri/response_type=code -미구현으로 처리할 예정
        return "https://kauth.kakao.com/oauth/authorize?...";
    }

    /**
     * 인가 코드 -> 사용자 정보 교환. - 미구현 예정
     */
    public KakaoUserInfo exchangeCode(String code) {
        // TODO: code -> access_token -> user info 요청 - 미구현으로 처리할 예정
        return new KakaoUserInfo("kakao-uid", null, "KakaoUser");
    }
}
