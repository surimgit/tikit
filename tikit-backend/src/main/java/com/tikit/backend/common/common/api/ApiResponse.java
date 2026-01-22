package com.tikit.backend.common.common.api;
 
 import io.swagger.v3.oas.annotations.media.Schema;
 import lombok.AllArgsConstructor;
 import lombok.Getter;
 

/**
 * 모든 REST API의 공통 응답
 *  <p>
 *      클라이언트는 HTTP status만 보지 말고, 반드시 {@link #code} 값을 기준으로 성공/실패를 판별
 *      성공시{@code code="SU"}, 실패 시 {@code code=""ERR_..."} 형태로 내려간다.
 *  </p>
 *  <p>
 *      실시간 이벤트(WS/FCM)의 data 구조와 REST 응답의 data 구조는 동일해야 하며,
 *      이 클래스의 {@link #data} 필드가 그 payload 컨테이너 역할을 한다.
 *  </p>
 *  <h2>
 *      Swagger(OpenAPI) 노출
 *  </h2>
 *  <p>
 *      Swagger UI에서 공통 응답 포맷을 일관되게 보여주기 위해 {@link Schema} 설명을 포함한다.
 *      제네릭 타입 {@code T} 자체는 문서에서 구체화되기 어려우므로,
 *      실제 컨트롤러 응답에서 {@code @ApiResponse}/{@code @Content}/{@code @Schema(implementation=...)} 등을 활용해
 *      data 스키마를 구체화하는 것을 권장한다.
 *  </p>
 *
 *  @param <T> API별 payload 타입
 * */


@Getter
@AllArgsConstructor
@Schema(name = "ApiResponse", description = "모든 REST API의 공통 응답 포맷")
public class ApiResponse<T> {

    @Schema(
            description = "응답 코드. 성공은 'SU', 실패는 'ERR_...' 형식",
            example = "SU",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String code;

    @Schema(
            description = "응답 메시지. 성공은 보통 'OK', 실패는 에러 설명",
            example = "OK",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String message;

    @Schema(
            description = "API별 실제 응답 payload",
            requiredMode = Schema.RequiredMode.NOT_REQUIRED
    )
    private T data;

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>("SU", "OK", data);
    }
}
