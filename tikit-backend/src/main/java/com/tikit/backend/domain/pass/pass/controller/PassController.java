package com.tikit.backend.domain.pass.pass.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.pass.dto.PassDetailResponse;
import com.tikit.backend.domain.pass.pass.dto.PassListResponse;
import com.tikit.backend.domain.pass.pass.dto.PassVerifyRequest;
import com.tikit.backend.domain.pass.pass.dto.PassVerifyResponse;
import com.tikit.backend.domain.pass.pass.service.PassService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/**
 * 출입권(티켓/토큰/태깅 검증) API Controller.
 *
 * <p>WS는 알림 전송 용도로만 사용하며, 토큰 발급/검증은 HTTP로 처리한다.</p>
 */
@Tag(name = "Pass", description = "출입권 티켓/토큰/태깅 검증 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pass")
public class PassController {

    private final PassService passService;

    /**
     * PASS-03 태깅 검증.
     *
     * <p>장비는 X-Device-Token 헤더로 인증한다.</p>
     */
    @Operation(
            summary = "태깅 검증",
            description = "장비가 태깅 이벤트를 서버에 전달하여 통과 여부를 확인한다.",
            operationId = "PASS-03"
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassVerifyResponse.class),
                            examples = {
                                    @ExampleObject(name = "allowed",
                                    value = "{\"allowed\":true,\"reason\":\"ALLOWED\"}"
                                    ),
                                    @ExampleObject(
                                            name = "token_not_found",
                                            value = "{\"allowed\":false,\"reason\":\"TOKEN_NOT_FOUND\"}"
                                    ),
                                    @ExampleObject(
                                            name = "unauthorized_device",
                                            value = "{\"allowed\":false,\"reason\":\"UNAUTHORIZED_DEVICE\"}"
                                    )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "장비 인증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\",\"errors\":[{\"field\":\"deviceToken\",\"reason\":\"invalid\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "장비/토큰 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/verify")
    public ApiResponse<PassVerifyResponse> verify(
            @Parameter(in = ParameterIn.HEADER, description = "장비 인증 토큰", required = true, example = "DEVICE_TOKEN")
            @RequestHeader("X-Device-Token") @NotBlank String deviceToken,
            @Valid @RequestBody PassVerifyRequest req
    ) {
        return ApiResponse.ok(passService.verifyTag(deviceToken, req));
    }

    /**
     * PASS-04 출입증 상세 조회.
     *
     * <p>수혜자(카드 소유자) 또는 발급자만 조회 가능.</p>
     */
    @Operation(
            summary = "출입증 상세 조회",
            description = "passId로 출입증 상세(nfcUuid 등)를 조회한다.",
            operationId = "PASS-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassDetailResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"nfcUuid\":\"NFC-UUID-XYZ\",\"status\":\"ACTIVE\",\"startAt\":\"2026-02-04T10:00:00\",\"endAt\":\"2027-02-04T10:00:00\",\"groupId\":2001,\"cardId\":1001,\"issuerUserId\":10}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "forbidden",
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"passId\",\"reason\":\"not_allowed\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"passId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @GetMapping("/{passId}")
    public ApiResponse<PassDetailResponse> detail(
                @AuthenticationPrincipal Jwt jwt,
                @PathVariable Long passId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(passService.getPassDetail(userId, passId));
    }

    /**
     * PASS-05 임시 출입증 목록 조회
     * <p>내 카드에 부여된 임시 출입증 목록을 조회한다.</p>
     * */
    @Operation(
            summary = "임시 출입증 목록 조회",
            description = "내 카드에 부여된 임시 출입증 목록을 조회한다.",
            operationId = "PASS-05",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"items\":[{\"passId\":7001,\"nfcUuid\":\"NFC-UUID-XYZ\",\"status\":\"ACTIVE\",\"startAt\":\"2026-02-04T10:00:00\",\"endAt\":\"2026-02-04T22:00:00\",\"groupId\":2001,\"cardId\":1001,\"issuerUserId\":10}],\"totalCount\":1}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\",\"errors\":[{\"field\":\"userId\",\"reason\":\"empty\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"cardId\",\"reason\":\"empty\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "forbidden",
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"cardId\",\"reason\":\"not_owner\"}]}"
                            )
                    )
            )
    })
    @GetMapping
    public ApiResponse<PassListResponse> listMyPasses(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam Long cardId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(passService.getMyPasses(userId, cardId));
    }

    private long parseUserId(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
        }
        try {
            return Long.parseLong(jwt.getSubject());
        } catch (NumberFormatException e) {
            throw new ApiException(ErrorCode.ERR_UNAUTHORIZED);
        }
    }
}
