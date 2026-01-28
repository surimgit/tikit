package com.tikit.backend.domain.auth.service;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.auth.dto.*;
import com.tikit.backend.domain.user.entity.User;
import com.tikit.backend.domain.user.repository.UserRepository;
import com.tikit.backend.domain.wallet.entity.WalletSyncState;
import com.tikit.backend.domain.wallet.repository.WalletSyncStateRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

/**
 * Auth 서비스.
 *
 * <p>회원가입/로그인/아이디 찾기/비밀번호 재설정 및 OAuth 콜백 처리를 담당한다.</p>
 */
@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;
    private final KakaoOAuthService kakaoOAuthService;
    private final WalletSyncStateRepository walletSyncStateRepository;

    /**
     * 회원가입 처리.
     *
     * @throws ApiException loginId/email/phoneNumber 중복 시 ERR_CONFLICT
     */
    @Transactional
    public SignUpResponse signUp(SignUpRequest req) {
        if (req.loginId() == null || req.loginId().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "loginId", "required");
        }
        if (req.password() == null || req.password().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "password", "required");
        }
        if (req.name() == null || req.name().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "required");
        }
        if (req.email() == null || req.email().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "email", "required");
        }
        if (req.phoneNumber() == null || req.phoneNumber().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "phoneNumber", "required");
        }

        if (userRepository.existsByLoginId(req.loginId())) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "loginId", "duplicate");
        }
        if (userRepository.existsByEmail(req.email())) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "email", "duplicate");
        }
        if (userRepository.existsByPhoneNumber(req.phoneNumber())) {
            throw new ApiException(ErrorCode.ERR_CONFLICT, "phoneNumber", "duplicate");
        }

        User saved = userRepository.save(User.builder()
                .loginId(req.loginId())
                .password(passwordEncoder.encode(req.password()))
                .name(req.name())
                .email(req.email())
                .phoneNumber(req.phoneNumber())
                .provider("GENERAL")
                .deviceUuid(req.deviceUuid())
                .build());

        initWalletSyncState(saved);

        return new SignUpResponse(
                saved.getUserId(),
                saved.getLoginId(),
                saved.getEmail(),
                saved.getName()
        );
    }

    /**
     * 회원가입(신규 사용자) 직후 명함첩 동기화 상태를 초기 생성한다.
     *
     * <p>wallet_sync_state는 owner_id가 PK이므로 신규 유저는 기본 row가 반드시 필요하다.</p>
     *
     * @param user 생성된 사용자 엔티티
     */
    private void initWalletSyncState(User user) {
        if (user == null || user.getUserId() == null) {
            throw new ApiException(ErrorCode.ERR_INTERNAL, "user", "invalid");
        }

        if (walletSyncStateRepository.findById(user.getUserId()).isPresent()) {
            return;
        }

        WalletSyncState state = WalletSyncState.builder()
                .ownerId(user.getUserId())
                .owner(user)
                .lastUpdateId(0L)          // DDL default 0
                .pendingCardIds("[]")      // JSON Array 기본값
                .occurredAt(LocalDateTime.now())
                .build();

        walletSyncStateRepository.save(state);
    }


    /**
     * 로컬 로그인 처리.
     *
     * @throws ApiException 로그인 실패 시 ERR_UNAUTHORIZED
     */
    @Transactional
    public TokenPair login(LoginRequest req) {
        if (req.loginId() == null || req.loginId().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "loginId", "required");
        }
        if (req.password() == null || req.password().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "password", "required");
        }

        User user = userRepository.findByLoginId(req.loginId())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_UNAUTHORIZED, "loginId", "not_found"));

        if (!passwordEncoder.matches(req.password(), user.getPassword())) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "password", "mismatch");
        }

        var tp = tokenService.issue(user);
        return new TokenPair(
                tp.accessToken(),
                tp.refreshToken(),
                tp.accessTokenExpiresIn(),
                tp.refreshTokenExpiresIn()
        );
    }

    /**
     * 아이디 찾기.
     *
     * @throws ApiException 사용자 없음 시 ERR_NOT_FOUND
     */
    @Transactional(readOnly = true)
    public FindIdResponse findId(FindIdRequest req) {
        if (req.name() == null || req.name().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "required");
        }
        if (req.phoneNumber() == null || req.phoneNumber().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "phoneNumber", "required");
        }

        User user = userRepository.findByNameAndPhoneNumber(req.name(), req.phoneNumber())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        if (user.getEmail() == null || user.getEmail().isBlank()) {
            throw new ApiException(ErrorCode.ERR_NOT_FOUND);
        }
        return new FindIdResponse(maskEmail(user.getEmail()));
    }

    /**
     * 비밀번호 재설정.
     *
     * @throws ApiException 사용자 없음 시 ERR_NOT_FOUND
     */
    @Transactional
    public void resetPassword(PasswordResetRequest req) {
        if (req.email() == null || req.email().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "email", "required");
        }
        if (req.name() == null || req.name().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "name", "required");
        }
        if (req.phoneNumber() == null || req.phoneNumber().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "phoneNumber", "required");
        }
        if (req.newPassword() == null || req.newPassword().isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "newPassword", "required");
        }

        User user = userRepository.findByEmailAndNameAndPhoneNumber(req.email(), req.name(), req.phoneNumber())
                .orElseThrow(() -> new ApiException(ErrorCode.ERR_NOT_FOUND));

        // verifyCode 검증은 MVP에서 생략 가능. 필요 시 별도 검증 로직 추가.
        user.changePassword(passwordEncoder.encode(req.newPassword()));
    }

    /**
     * 카카오 콜백 처리.
     *
     * <p>인가코드를 카카오에 전달해 사용자 정보를 얻고, 로그인 토큰을 발급한다.</p>
     */
    @Transactional
    public KakaoCallbackResponse handleKakaoCallback(String code, String state, String error, String errorDescription) {
        if (error != null && !error.isBlank()) {
            throw new ApiException(ErrorCode.ERR_OAUTH_KAKAO, "kakao", error);
        }
        if (code == null || code.isBlank()) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "code", "required");
        }

        KakaoOAuthService.KakaoUserInfo kakaoUser = kakaoOAuthService.exchangeCode(code);
        if (kakaoUser == null || kakaoUser.kakaoId() == null || kakaoUser.kakaoId().isBlank()) {
            throw new ApiException(ErrorCode.ERR_OAUTH_KAKAO, "kakao", "invalid_user");
        }

        String loginId = "kakao:" + kakaoUser.kakaoId();

        User user = userRepository.findByLoginId(loginId).orElse(null);
        if (user == null) {
            user = userRepository.save(User.builder()
                    .loginId(loginId)
                    .password(passwordEncoder.encode("kakao-oauth"))
                    .name(kakaoUser.name() == null ? "KakaoUser" : kakaoUser.name())
                    .email(kakaoUser.email())
                    .phoneNumber(null)
                    .provider("KAKAO")
                    .deviceUuid(null)
                    .build());

            // 신규 생성된 사용자만 wallet 생성
            initWalletSyncState(user);
        }

        var tp = tokenService.issue(user);
        return new KakaoCallbackResponse(
                tp.accessToken(),
                tp.refreshToken(),
                tp.accessTokenExpiresIn(),
                tp.refreshTokenExpiresIn(),
                new KakaoCallbackResponse.KakaoUserSummary(user.getUserId(), "KAKAO")
        );
    }

    /**
     * AUTH-09 카카오 토큰 교환(모바일).
     *
     * <p>idToken 또는 accessToken을 검증하고 사용자 정보를 조회한 뒤 토큰을 발급한다.</p>
     */
    @Transactional
    public KakaoTokenExchangeResponse exchangeKakaoToken(KakaoTokenExchangeRequest req) {
        String idToken = req == null ? null : req.idToken();
        String accessToken = req == null ? null : req.accessToken();

        boolean hasIdToken = idToken != null && !idToken.isBlank();
        boolean hasAccessToken = accessToken != null && !accessToken.isBlank();

        if (!hasIdToken && !hasAccessToken) {
            throw new ApiException(ErrorCode.ERR_VALIDATION, "idToken/accessToken", "required");
        }

        KakaoOAuthService.KakaoUserInfo kakaoUser = hasIdToken
                ? kakaoOAuthService.fetchUserInfoByIdToken(idToken)
                : kakaoOAuthService.fetchUserInfoByAccessToken(accessToken);

        if (kakaoUser == null || kakaoUser.kakaoId() == null || kakaoUser.kakaoId().isBlank()) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED, "kakao", "kakao_userinfo_missing");
        }

        String loginId = "kakao:" + kakaoUser.kakaoId();

        final boolean[] created = {false};
        User user = userRepository.findByLoginId(loginId).orElse(null);
        if (user == null) {
            user = userRepository.save(User.builder()
                    .loginId(loginId)
                    .password(passwordEncoder.encode("kakao-oauth"))
                    .name(kakaoUser.name() == null ? "KakaoUser" : kakaoUser.name())
                    .email(kakaoUser.email())
                    .phoneNumber(null)
                    .provider("KAKAO")
                    .deviceUuid(null)
                    .build());

            // 신규 생성된 사용자만 Wallet 생성
            initWalletSyncState(user);
        }

        var tp = tokenService.issue(user);
        return new KakaoTokenExchangeResponse(
                tp.accessToken(),
                tp.refreshToken(),
                tp.accessTokenExpiresIn(),
                tp.refreshTokenExpiresIn(),
                new KakaoTokenExchangeResponse.KakaoUserSummary(user.getUserId(), "KAKAO")
        );
    }
    /**
     * 이메일 마스킹.
     */
    private String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "";
        String[] parts = email.split("@", 2);
        String name = parts[0];
        String domain = parts[1];
        if (name.length() <= 2) return name.charAt(0) + "***@" + domain;
        return name.substring(0, 2) + "***@" + domain;
    }
    public String buildKakaoAuthorizeUrl(String redirectUri, String state, String scope, String prompt) {
        return kakaoOAuthService.buildAuthorizeUrl(redirectUri, state, scope, prompt);
    }
}
