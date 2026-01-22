package com.tikit.backend.domain.auth.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.auth.dto.*;
import com.tikit.backend.domain.auth.service.AuthService;
import com.tikit.backend.domain.auth.service.TokenService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/**
 * Auth API 컨트롤러.
 *
 * <p>회원가입/로그인/토큰 재발급/로그아웃 및 소셜 로그인 엔드포인트를 제공한다.</p>
 */
@Tag(name = "Auth", description = "회원가입/로그인/토큰/소셜 로그인 API")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final TokenService tokenService;
    private final AuthService authService;

    /**
     * AUTH-01 회원가입.
     *
     * <p>loginId/email/phoneNumber 중복을 검사하고 계정을 생성한다.</p>
     */
    @SecurityRequirement(name = "")
    @Operation(
            summary = "일반 회원가입",
            description = "로컬 계정을 생성한다.",
            operationId = "AUTH-01"
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = SignUpResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/signup")
    public ApiResponse<SignUpResponse> signup(@Valid @RequestBody SignUpRequest req) {
        return ApiResponse.ok(authService.signUp(req));
    }


    /**
     * AUTH-02 로컬 로그인.
     *
     * <p>loginId/비밀번호를 검증하고 토큰을 발급한다.</p>
     */
    @Operation(
            summary = "로컬 로그인",
            description = "loginId/비밀번호로 로그인하고 토큰을 발급한다.",
            operationId = "AUTH-02"
    )
    @SecurityRequirement(name = "")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = TokenPair.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/login")
    public ApiResponse<TokenPair> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok(authService.login(req));
    }

    /**
     * AUTH-03 토큰 재발급.
     *
     * <p>Refresh Token Rotation 정책을 적용한다.</p>
     */
    @SecurityRequirement(name = "")
    @Operation(
            summary = "토큰 재발급",
            description = "refreshToken으로 access/refresh 토큰을 재발급한다(rotate).",
            operationId = "AUTH-03"
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = TokenPair.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "토큰 만료/위조/폐기",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/refresh")
    public ApiResponse<TokenPair> refresh(@Valid @RequestBody RefreshRequest req) {
        var tp = tokenService.refresh(req.refreshToken());
        return ApiResponse.ok(new TokenPair(
                tp.accessToken(),
                tp.refreshToken(),
                tp.accessTokenExpiresIn(),
                tp.refreshTokenExpiresIn()
        ));
    }

    /**
     * AUTH-04 로그아웃.
     *
     * <p>현재 사용자 기준으로 모든 refresh 토큰을 폐기한다.</p>
     */
    @Operation(
            summary = "로그아웃",
            description = "현재 사용자 refresh 토큰을 전부 폐기한다.",
            operationId = "AUTH-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공"
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/logout")
    public ApiResponse<Void> logout(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
        }
        long userId;
        try {
            userId = Long.parseLong(jwt.getSubject());
        } catch (NumberFormatException e) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
        }
        tokenService.logout(userId);
        return ApiResponse.ok(null);
    }

    /**
     * AUTH-05 아이디 찾기.
     */
    @Operation(
            summary = "아이디 찾기",
            description = "이름+휴대폰 번호로 마스킹된 이메일을 반환한다.",
            operationId = "AUTH-05"
    )
    @SecurityRequirement(name = "")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = FindIdResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/find-id")
    public ApiResponse<FindIdResponse> findId(@Valid @RequestBody FindIdRequest req) {
        return ApiResponse.ok(authService.findId(req));
    }

    /**
     * AUTH-06 비밀번호 재설정.
     *
     * <p>이메일/이름/휴대폰 번호를 검증한 뒤 새 비밀번호로 변경한다.</p>
     */
    @Operation(
            summary = "비밀번호 재설정",
            description = "이메일+이름+휴대폰 번호를 검증 후 비밀번호를 변경한다.",
            operationId = "AUTH-06"
    )
    @SecurityRequirement(name = "")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = SimpleResultResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/password/reset")
    public ApiResponse<SimpleResultResponse> resetPassword(@Valid @RequestBody PasswordResetRequest req) {
        authService.resetPassword(req);
        return ApiResponse.ok(new SimpleResultResponse("OK"));
    }

    /**
     * AUTH-07 카카오 로그인 시작.
     *
     * <p>카카오 authorize URL로 302 리다이렉트한다.</p>
     */
    @Operation(
            summary = "카카오 로그인 시작",
            description = "카카오 authorize URL로 302 redirect 한다.",
            operationId = "AUTH-07"
    )
    @SecurityRequirement(name = "")
    @Parameter(name = "redirectUri", in = ParameterIn.QUERY, required = true)
    @Parameter(name = "state", in = ParameterIn.QUERY)
    @Parameter(name = "scope", in = ParameterIn.QUERY)
    @Parameter(name = "prompt", in = ParameterIn.QUERY)
    @GetMapping("/oauth/kakao")
    public ResponseEntity<Void> kakaoAuthorize(
            @RequestParam String redirectUri,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String scope,
            @RequestParam(required = false) String prompt
    ) {
        String url = authService.buildKakaoAuthorizeUrl(redirectUri, state, scope, prompt);
        return ResponseEntity.status(302).header(HttpHeaders.LOCATION, url).build();
    }

    /**
     * AUTH-08 카카오 콜백 처리.
     *
     * <p>인가코드를 처리하고 TokenPair를 JSON으로 반환한다.</p>
     */
    @Operation(
            summary = "카카오 콜백 처리",
            description = "인가코드를 처리하고 TokenPair JSON을 반환한다.",
            operationId = "AUTH-08"
    )
    @SecurityRequirement(name = "")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = KakaoCallbackResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/oauth/kakao/callback")
    public ApiResponse<KakaoCallbackResponse> kakaoCallback(
            @RequestParam(required = false) String code,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String error,
            @RequestParam(required = false) String error_description
    ) {
        return ApiResponse.ok(authService.handleKakaoCallback(code, state, error, error_description));
    }
    /**
     * AUTH-09 카카오 토큰 교환(모바일).
     *
     * <p>idToken 또는 accessToken을 받아 우리 서비스 토큰을 발급한다.</p>
     */
    @Operation(
            summary = "카카오 토큰 교환(모바일)",
            description = "idToken 또는 accessToken으로 우리 서비스 TokenPair를 발급한다.",
            operationId = "AUTH-09"
    )
    @SecurityRequirement(name = "")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = KakaoTokenExchangeResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "카카오 인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500", description = "서버 오류",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/oauth/kakao/token")
    public ApiResponse<KakaoTokenExchangeResponse> kakaoTokenExchange(
            @RequestBody KakaoTokenExchangeRequest req
    ) {
        return ApiResponse.ok(authService.exchangeKakaoToken(req));
    }
}