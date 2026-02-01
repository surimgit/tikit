package com.tikit.backend.domain.pass.pass.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.pass.dto.PassTicketExchangeRequest;
import com.tikit.backend.domain.pass.pass.dto.PassTicketExchangeResponse;
import com.tikit.backend.domain.pass.pass.dto.PassTicketIssueRequest;
import com.tikit.backend.domain.pass.pass.dto.PassTicketIssueResponse;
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
     * PASS-01 출입 티켓 발급.
     *
     * <p>발급자는 그룹 소유자(기기 등록자)만 가능하다.</p>
     */
    @Operation(
            summary = "출입 티켓 발급",
            description = "소유자가 출입 티켓을 발급한다. (티켓 유효기간은 서버의 TICKET_TTL로 관리됨)",
    operationId = "PASS-01",
    security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassTicketIssueResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"ticketId\":\"a3f1b8c2d9e44c8aa1e2f9c3b4d5e6f7\",\"expiresAt\":\"2026-01-31T12:30:00\"}"
                    )
            )
        ),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
                responseCode = "400", description = "요청값 검증 실패",
                content = @Content(
                        schema = @Schema(implementation = ErrorResponse.class),
                        examples = @ExampleObject(
                                name = "validation",
                                value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"cardId\",\"reason\":\"required\"}]}"
                        )
                )
        ),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
                responseCode = "401", description = "인증 실패",
                content = @Content(
                        schema = @Schema(implementation = ErrorResponse.class),
                        examples = @ExampleObject(
                                name = "unauthorized",
                                value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 /토큰 만료\"}"
                        )
                )
        ),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
                responseCode = "403", description = "권한 없음",
                content = @Content(
                        schema = @Schema(implementation = ErrorResponse.class),
                        examples = @ExampleObject(
                                name = "forbidden",
                                value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"groupId\",\"reason\":\"not_owner\"}]}"
                        )
                )
        ),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
                responseCode = "404", description = "대상 없음",
                content = @Content(
                        schema = @Schema(implementation = ErrorResponse.class),
                        examples = @ExampleObject(
                                name = "not_found",
                                value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"groupId\",\"reason\":\"not_found\"}]}"
                        )
                )
        )
    })
    @PostMapping("/tickets")
    public ApiResponse<PassTicketIssueResponse> issueTicket(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PassTicketIssueRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(passService.issueTicket(userId, req));
    }

    /**
     * PASS-02 티켓 교환(출입 토큰 발급).
     *
     * <p>티켓은 1회성으로 소비되며, 만료되었거나 이미 사용된 티켓은 실패한다.</p>
     */
    @Operation(
            summary = "티켓 교환",
            description = "ticketId로 출입 토큰(nfcUuid)을 발급한다.",
            operationId = "PASS-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassTicketExchangeResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"nfcUuid\":\"NFC-UUID-XYZ\",\"startAt\":\"2026-01-31T12:00:00\",\"endAt\":\"2026-02-01T12:00:00\",\"groupId\":2001}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"ticketId\",\"reason\":\"empty\"}]}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"ticketId\",\"reason\":\"not_owner\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "티켓 만료/없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"ticketId\",\"reason\":\"expired_or_invalid\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/tickets/exchange")
    public ApiResponse<PassTicketExchangeResponse> exchangeTicket(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PassTicketExchangeRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(passService.exchangeTicket(userId, req));
    }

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
