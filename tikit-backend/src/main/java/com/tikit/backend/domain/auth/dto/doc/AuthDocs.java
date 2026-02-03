package com.tikit.backend.domain.auth.dto.doc;

import com.tikit.backend.domain.auth.dto.TokenPair;
import io.swagger.v3.oas.annotations.media.Schema;

/**
 * Swagger 문서 전용 응답 모델.
 *
 * <p>{@code ApiResponse <T>}는 제네릭이라 Swagger에서 data 스키마가 뭉개질 수 있다.
 * 또한 ApiResponse는 무인자 생성자가 없어서 상속 기반 문서 래퍼가 컴파일되지 않는다.</p>
 *
 * <p>따라서 문서에서는 ApiResponse와 동일한 shape을 가진 모델을 별도로 둔다.</p>
 */
public final class AuthDocs {

    private AuthDocs() {}

    @Schema(name = "AuthSignupOk", description = "회원가입 성공 응답")
    public record SignupOk(
            @Schema(example = "SU")
            String code,

            @Schema(example = "OK")
            String message,

            TokenPair data
    ) {}

    @Schema(name = "AuthLoginOk", description = "로그인 성공 응답")
    public record LoginOk(
            @Schema(example = "SU")
            String code,

            @Schema(example = "OK")
            String message,

            TokenPair data
    ) {}

    @Schema(name = "AuthRefreshOk", description = "토큰 재발급 성공 응답")
    public record RefreshOk(
            @Schema(example = "SU") String code,
            @Schema(example = "OK") String message,
            TokenPair data
    ) {}

    @Schema(name = "AuthLogoutOk", description = "로그아웃 성공 응답")
    public record LogoutOk(
            @Schema(example = "SU") String code,
            @Schema(example = "OK") String message,
            @Schema(description = "데이터 없음", nullable = true) Object data
    ) {}
}