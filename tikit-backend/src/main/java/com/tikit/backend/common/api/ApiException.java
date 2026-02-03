package com.tikit.backend.common.api;

import lombok.Getter;

import java.util.List;

/**
 * 공통 예외 타입
 * <p>
 * 서비스/도메인 계층에서 에러 상황을 표현하기 위해 던지는 런타임 예외
 * {@link ErrorCode}를 기반으로 에러 코드를 표준화하고, 전역 예외 처리기에서
 * {@link ApiResponse}의 여러 포맷으로 변환하는 것을 전제로 한다.
 *</p>
 * 사용 의도
 *<p>
 * 비즈니스 규칙 위반, 권한 상태 등을 의도적으로 클라이언트에게 알려야하는 오류
 * 컨트롤러에서 직접 응답 만들지 말고, 예외로 던져서 공통 처리로 일원화
 *</p>
 * 메세지 정책
 *<p>
 * {@link ApiException(ErrorCode)} : {@link ErrorCode#defaultMessage()}를 기본 메세지로 사용
 * {@link ApiException(ErrorCode, String)} : 호출부에서 메세지를 오버라이드
 * </p>
 * */

@Getter
public class ApiException extends RuntimeException{
    private final ErrorCode errorCode;
    private final List<ErrorResponse.FieldError> errors;

    public ApiException(ErrorCode errorCode) {
        super(errorCode.defaultMessage());
        this.errorCode = errorCode;
        this.errors = null;
    }

    public ApiException(ErrorCode errorCode, String message) {
        super(message);
        this.errorCode = errorCode;
        this.errors = null;
    }

    public ApiException(ErrorCode errorCode, String field, String reason) {
        super(errorCode.defaultMessage());
        this.errorCode = errorCode;
        this.errors = List.of(new ErrorResponse.FieldError(field, reason));
    }

    public ApiException(ErrorCode errorCode, String message, List<ErrorResponse.FieldError> errors) {
        super(message);
        this.errorCode = errorCode;
        this.errors = errors;
    }

    public ApiException(ErrorCode errorCode, String message, Throwable cause) {
        super(message, cause);
        this.errorCode = errorCode;
        this.errors = null;
    }

    public ApiException(ErrorCode errorCode, String field, String reason, Throwable cause){
        super(errorCode.defaultMessage(),cause);
        this.errorCode = errorCode;
        this.errors = List.of(new ErrorResponse.FieldError(field, reason));
    }
}
