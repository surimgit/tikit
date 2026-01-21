package com.tickit.backend.common.api;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.List;

/**
 * 표준 에러 응답 DTO.
 *
 * <p>
 *     전역 예외 처리기(GlobalExceptionHandler 등)에서 {@link ApiException} 또는 validation 예외를 받아
 *     클라이언트에 반환하는 실패 응답 바디 모델이다.
 * </p>
 *
 * <h2>필드 의미</h2>
 * <ul>
 *   <li>{@link #code}: {@link ErrorCode}의 문자열 코드 (예: ERR_VALIDATION)</li>
 *   <li>{@link #message}: 사용자/클라이언트에게 전달할 설명 메시지</li>
 *   <li>{@link #errors}: 필드 단위 오류 목록. 검증 실패 등 특정 상황에서만 포함될 수 있다.</li>
 * </ul>
 *
 * <h2>Swagger(OpenAPI) 관련</h2>
 * <p>컨트롤러의 {@code @ApiResponses}에서 실패 응답 바디의 스키마로 사용된다.
 * 예: {@code @Schema(implementation = ErrorResponse.class)}</p>
 */
@Getter
@AllArgsConstructor
@Schema(name = "ErrorResponse", description = "표준 에러 응답 포맷")
public class          ErrorResponse {

    @Schema(
            description = "표준 에러 코드. ErrorCode enum name을 그대로 사용",
            example = "ERR_VALIDATION",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String code;

    @Schema(
            description = "에러 메시지",
            example = "요청 값이 올바르지 않습니다.",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String message;

    @Schema(
            description = "필드 단위 에러 목록(검증 실패 등에서만 포함). 없으면 null일 수 있다.",
            requiredMode = Schema.RequiredMode.NOT_REQUIRED
    )
    private List<FieldError> errors;

    /**
     * 필드 단위 오류 정보.
     *
     * <p>
     *     주로 {@link ErrorCode#ERR_VALIDATION} 상황에서 사용된다.
     * </p>
     */
    @Getter
    @AllArgsConstructor
    @Schema(name = "ErrorFieldError", description = "필드 단위 오류 정보")
    public static class FieldError {

        @Schema(
                description = "오류가 발생한 필드명",
                example = "phoneNumber",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        private String field;

        @Schema(
                description = "오류 원인(규약). 예: required, duplicate, invalid_format 등",
                example = "duplicate",
                requiredMode = Schema.RequiredMode.REQUIRED
        )
        private String reason;
    }

    /**
     * 필드 오류 목록이 없는 일반 에러 응답 생성.
     */
    public static ErrorResponse of(ErrorCode ec, String message) {
        return new ErrorResponse(ec.code(), message, null);
    }

    /**
     * 필드 오류 목록을 포함하는 에러 응답 생성.
     */
    public static ErrorResponse of(ErrorCode ec, String message, List<FieldError> errors) {
        return new ErrorResponse(ec.code(), message, errors);
    }
}
