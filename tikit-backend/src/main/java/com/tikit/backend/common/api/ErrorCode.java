package com.tikit.backend.common.api;

import io.swagger.v3.oas.annotations.media.Schema;
import org.springframework.http.HttpStatus;


/**
 * API 표준 에러 코드 정의.
 *
 * <p>
 *     모든 실패 응답은 이 열거형 중 하나의 {@link ErrorCode}를 기준으로 생성된다.
 *     컨트롤러/서비스 계층에서는 HTTP Status나 메시지를 직접 다루지 않고,
 *     {@link ApiException} + {@link ErrorCode} 조합으로 예외를 던지는 것을 원칙으로 한다.
 * </p>
 *
 * <h2>
 *     역할
 * </h2>
 * <ul>
 *   <li>HTTP Status 결정</li>
 *   <li>클라이언트 노출용 에러 코드 문자열 표준화</li>
 *   <li>기본 에러 메시지 제공</li>
 * </ul>
 *
 * <h2>클라이언트 사용 규칙</h2>
 * <p>클라이언트는 {@code message} 문자열이 아니라,
 * 반드시 {@link #code()} 값(예: {@code ERR_UNAUTHORIZED})을 기준으로 분기한다.</p>
 *
 * <h2>Swagger(OpenAPI) 관련</h2>
 * <p>본 enum 자체는 직접 응답 모델로 노출되지 않는다.
 * 실제 OpenAPI 문서에서는 에러 응답 DTO의 {@code code} 필드 예시 값으로 참조된다.</p>
 */

@Schema(description = "API 표준 에러 코드 목록")
public enum ErrorCode {

    /**
     * 요청 값 검증 실패 400
     * */
    @Schema(description = "요청 값 검증 실패 (필수 값 누락, 형식 오류 등)")
    ERR_VALIDATION(HttpStatus.BAD_REQUEST, "요청 값이 올바르지 않습니다."),

    /**
     * 인증 실패 또는 토큰 만료 401
     * */
    @Schema(description = "인증 실패 또는 토큰 만료")
    ERR_UNAUTHORIZED(HttpStatus.UNAUTHORIZED, "인증 실패 / 토큰 만료"),

    /**
     * 접근 권한 없음 403
     * */
    @Schema(description = "접근 권한 없음")
    ERR_FORBIDDEN(HttpStatus.FORBIDDEN, "권한 없음"),

    /**
     * 요청한 리소스를 찾을 수 없음 404
     * */
    @Schema(description = "요청한 리소스를 찾을 수 없음")
    ERR_NOT_FOUND(HttpStatus.NOT_FOUND, "대상 없음"),

    /**
     * 중복 요청 또는 리소스 충돌 409
     * */
    @Schema(description = "중복 요청 또는 리소스 충돌")
    ERR_CONFLICT(HttpStatus.CONFLICT, "중복 / 충돌"),

    /**
     * 서버 내부 오류 (예상하지 못한 예외) 500
     * */
    @Schema(description = "서버 내부 오류 (예상하지 못한 예외)")
    ERR_INTERNAL(HttpStatus.INTERNAL_SERVER_ERROR, "서버 오류"),

    /**
     * 카카오 로그인 실패 400 - custom error
     * */
    @Schema(description = "카카오 로그인 실패")
    ERR_OAUTH_KAKAO(HttpStatus.BAD_REQUEST, "카카오 로그인 실패");

    /**
     * 매핑될 HTTP 상태 코드
     * */
    private final HttpStatus status;

    /**
     * 기본 에러 메세지
     * */
    private final String defaultMessage;

    ErrorCode(HttpStatus status, String defaultMessage) {
        this.status = status;
        this.defaultMessage = defaultMessage;
    }

    public HttpStatus status(){
        return status;
    }
    public String defaultMessage(){
        return defaultMessage;
    }
    public String code() {
        return name();
    }
}
