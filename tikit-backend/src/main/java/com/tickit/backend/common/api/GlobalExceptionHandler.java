package com.tickit.backend.common.api;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.env.Environment;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.Arrays;
import java.util.List;

/**
 * 전역 예외 처리기.
 *
 * <p>도메인/서비스 계층에서 던진 {@link ApiException}을 표준 에러 응답으로 변환한다.</p>
 * <p>MVP 정책: 에러 응답에는 meta를 포함하지 않는다.</p>
 */
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    /**
     * 활성화된 Spring Profile 확인을 위한 Environment.
     * <p>운영(prod) 환경 여부 판단에 사용된다.</p>
     */
    private final Environment environment;

    /**
     * {@link ApiException} 처리.
     *
     * <p>서비스/도메인 계층에서 의도적으로 발생시킨 예외를 처리한다.
     * {@link ErrorCode}에 정의된 HTTP Status와 메시지 정책을 그대로 따른다.</p>
     */
    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorResponse> handleApiException(ApiException e) {
        ErrorCode ec = e.getErrorCode();

        if (e.getErrors() != null && !e.getErrors().isEmpty()) {
            return ResponseEntity
                    .status(ec.status())
                    .body(ErrorResponse.of(ec, e.getMessage(), e.getErrors()));
        }

        return ResponseEntity
                .status(ec.status())
                .body(ErrorResponse.of(ec, e.getMessage()));
    }

    /**
     * {@link IllegalArgumentException} 처리.
     *
     * <p>잘못된 요청 파라미터, 값 검증 실패 등
     * 명시적인 클라이언트 오류를 표현하기 위한 기본 처리기다.</p>
     *
     * <p>예외 메시지가 비어 있는 경우,
     * {@link ErrorCode#ERR_VALIDATION}의 기본 메시지를 사용한다.</p>
     */
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> handleIllegalArgument(IllegalArgumentException e) {
        ErrorCode ec = ErrorCode.ERR_VALIDATION;
        String msg = safeMessage(e.getMessage(), ec.defaultMessage());

        return ResponseEntity
                .status(ec.status())
                .body(ErrorResponse.of(ec, msg));
    }

    /**
     * 처리되지 않은 모든 예외에 대한 최종 fallback 처리기.
     *
     * <p>예상하지 못한 런타임 예외를 포함하며,
     * 서버 로그에는 전체 스택 트레이스를 기록한다.</p>
     *
     * <p>클라이언트로 내려보내는 메시지는 실행 환경에 따라 달라진다.</p>
     * <ul>
     *   <li>prod 환경: {@link ErrorCode#ERR_INTERNAL}의 기본 메시지</li>
     *   <li>그 외 환경: 실제 예외 메시지(디버깅 목적)</li>
     * </ul>
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleUnknown(Exception e) {
        ErrorCode ec = ErrorCode.ERR_INTERNAL;

        // 서버 로그에는 항상 상세 정보 기록
        log.error("Unhandled exception", e);

        String msg = isProdProfile()
                ? ec.defaultMessage()
                : safeMessage(e.getMessage(), ec.defaultMessage());

        return ResponseEntity
                .status(ec.status())
                .body(ErrorResponse.of(ec, msg));
    }
    /**
     * {@link MethodArgumentNotValidException} 처리.
     *
     * <p>{@code @Valid @RequestBody} 검증 실패 시 발생한다.
     * {@link ErrorCode#ERR_VALIDATION} + errors[] 형태로 내려준다.</p>
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleMethodArgumentNotValid(MethodArgumentNotValidException e) {
        ErrorCode ec = ErrorCode.ERR_VALIDATION;

        List<ErrorResponse.FieldError> errors = e.getBindingResult().getFieldErrors().stream()
                .map(fe -> new ErrorResponse.FieldError(fe.getField(), reasonOf(fe)))
                .toList();

        return ResponseEntity
                .status(ec.status())
                .body(ErrorResponse.of(ec, ec.defaultMessage(), errors));
    }

    private String reasonOf(FieldError fe) {
        // defaultMessage 우선, 없으면 code로 대체
        String msg = fe.getDefaultMessage();
        if (msg != null && !msg.isBlank()) return msg;
        String code = fe.getCode(); // NotBlank, Pattern, Size...
        return (code == null || code.isBlank()) ? "invalid" : code;
    }

    /**
     * {@link ConstraintViolationException} 처리.
     *
     * <p>{@code @Validated} + {@code @RequestParam/@PathVariable} 검증 실패 시 발생한다.</p>
     */
    @ExceptionHandler(ConstraintViolationException.class)
    public ResponseEntity<ErrorResponse> handleConstraintViolation(ConstraintViolationException e) {
        ErrorCode ec = ErrorCode.ERR_VALIDATION;

        List<ErrorResponse.FieldError> errors = e.getConstraintViolations().stream()
                .map(this::toFieldError)
                .toList();

        return ResponseEntity
                .status(ec.status())
                .body(ErrorResponse.of(ec, ec.defaultMessage(), errors));
    }

    private ErrorResponse.FieldError toFieldError(ConstraintViolation<?> v) {
        String path = (v.getPropertyPath() == null) ? "" : v.getPropertyPath().toString();
        String field = extractLastPath(path);
        String reason = (v.getMessage() == null || v.getMessage().isBlank()) ? "invalid" : v.getMessage();
        return new ErrorResponse.FieldError(field, reason);
    }

    private String extractLastPath(String path) {
        int idx = path.lastIndexOf('.');
        return (idx < 0) ? path : path.substring(idx + 1);
    }

    /**
     * 현재 실행 중인 애플리케이션이 prod 프로필인지 여부 판단.
     */
    private boolean isProdProfile() {
        return Arrays.asList(environment.getActiveProfiles()).contains("prod");
    }

    /**
     * 메시지가 null/blank 인 경우 fallback 메시지를 반환.
     */
    private String safeMessage(String message, String fallback) {
        return (message == null || message.isBlank()) ? fallback : message;
    }
}