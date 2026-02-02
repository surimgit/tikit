package com.tikit.backend.domain.exchange.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.exchange.dto.*;
import com.tikit.backend.domain.exchange.service.ExchangeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/**
 * 교환 API 컨트롤러
 */
@Tag(name = "Exchange", description = "명함 교환 API")
@RestController
@RequestMapping("/api/v1/exchange")
@RequiredArgsConstructor
public class ExchangeController {

    private final ExchangeService exchangeService;

    /**
     * EX-01 교환 즉시 확정.
     *
     * <p>코드 입력 없이 즉시 요청 관계를 연결하고, 알림 전송 후 확정 상태를 반환한다.</p>
     */
    @Operation(
            summary = "교환 즉시 확정",
            description = "요청 즉시 양측 명함을 교환하고 CONFIRMED 상태를 반환한다.",
            operationId = "EX-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ExchangeSessionCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"status\":\"CONFIRMED\",\"confirmedAt\":\"2026-01-22T12:34:56Z\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"partnerUserId\",\"reason\":\"required\"}]}"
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
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"partnerCardId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "이미 교환됨",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"relation\",\"reason\":\"already_linked\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/sessions")
    public ApiResponse<ExchangeSessionCreateResponse> createSession(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ExchangeSessionCreateRequest req
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(exchangeService.createSession(userId, req));
    }

    @Operation(
                summary = "오픈 그룹 교환 세션 생성",
                description = "호스트가 오픈 그룹 교환 세션을 생성하고 코드 1개를 발급한다.",
                operationId = "EX-02",
                security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ExchangeGroupSessionCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"sessionId\":\"exg_9wQ7sG2dLk\",\"expiresAt\":\"2026-02-02T10:15:00Z\",\"code\":\"a9Zk2P\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"durationMinutes\",\"reason\":\"invalid\"}]}"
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
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"hostCardId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "충돌",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\"}"
                            )
                    )
            )
    })
    @PostMapping("/sessions/group")
    public ApiResponse<ExchangeGroupSessionCreateResponse> createGroupSession(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ExchangeGroupSessionCreateRequest req
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(exchangeService.createGroupSession(userId, req));
    }

    @Operation(
            summary = "오픈 그룹 교환 확정(코드 입력)",
            description = "참여자가 1회용 코드를 입력해 교환을 확정한다.",
            operationId = "EX-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ExchangeGroupConfirmResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"sessionId\":\"exg_9wQ7sG2dLk\",\"status\":\"CONFIRMED\",\"confirmedAt\":\"2026-02-02T10:06:30Z\",\"hostCardId\":101}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"code\",\"reason\":\"required\"}]}"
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
                    responseCode = "404", description = "코드/세션 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"code\",\"reason\":\"invalid\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "세션 만료/종료/참여자 제한",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"session\",\"reason\":\"expired\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/sessions/group/confirm")
    public ApiResponse<ExchangeGroupConfirmResponse> confirmGroup(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ExchangeGroupConfirmRequest req
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(exchangeService.confirmGroupByCode(userId, req));
    }

    /**
     * jwt(sub)에서 userId 추출해주는 메서드
     * */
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
