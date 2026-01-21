package com.tickit.backend.domain.auth.service;

import org.springframework.stereotype.Service;

/**
 * Kakao OAuth 연동 서비스
 *
 * <p>인가 코드 교환 및 사용자 정보 조회를 담당한다.</p>
 * */
@Service
public class KakaoOAuthService {
    /**
     * 카카오 authorize URL 생성
     * */
    public String buildAuthorizeUrl(
            String redirectUri, String state,
            String scope, String prompt
    ){
        // TODO: client_id/redirect_uri/response_type=code 조합
        return "https://kauth.kakao.com/oauth/authorize?...";
    }
    /**
     * 인가 코드 -> 사용자 정보 교환.
     */
    public KakaoUserInfo exchangeCode(String code) {
        // TODO: code -> access_token -> user info 요청
        return new KakaoUserInfo("kakao-uid", null, "KakaoUser");
    }

    /**
     * 카카오 사용자 정보 DTO.
     */
    public record KakaoUserInfo(String kakaoId, String email, String name) {}

}
