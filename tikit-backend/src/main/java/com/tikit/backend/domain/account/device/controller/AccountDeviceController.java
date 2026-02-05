package com.tikit.backend.domain.account.device.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.account.device.dto.*;
import com.tikit.backend.domain.account.device.service.AccountDeviceService;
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

@Tag(name = "AccountDevice", description = "계정 장비 UID 사전등록 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/account/devices")
public class AccountDeviceController {

    private final AccountDeviceService accountDeviceService;

    @Operation(
            summary = "계정 장비 UID 등록",
            description = "내 계정에 장비 UID를 사전 등록한다.",
            operationId = "ACCOUNT-DEVICE-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = AccountDeviceRegisterResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceUid\":\"60CE01A4AE30\",\"createdAt\":\"2026-02-05T10:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"empty\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"\"errors\":[{\"field\":\"userId\",\"reason\":\"empty\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"userId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복 등록",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "duplicate",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"duplicate\"}]}"
                            )
                    )
            )
    })
    @PostMapping
    public ApiResponse<AccountDeviceRegisterResponse> register(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AccountDeviceRegisterRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(accountDeviceService.register(userId, req));
    }

    @Operation(
            summary = "계정 장비 UID 목록 조회",
            description = "내 계정에 사전 등록된 장비 UID 목록을 조회한다.",
            operationId = "ACCOUNT-DEVICE-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = AccountDeviceListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"items\":[{\"deviceUid\":\"60CE01A4AE30\",\"createdAt\":\"2026-02-05T10:00:00\"}],\"totalCount\":1}"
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
            )
    })
    @GetMapping
    public ApiResponse<AccountDeviceListResponse> list(
            @AuthenticationPrincipal Jwt jwt
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(accountDeviceService.list(userId));
    }

    @Operation(
            summary = "계정 장비 UID 삭제(멱등)",
            description = "내 계정에 사전 등록된 장비 UID를 삭제한다. 이미 삭제된 경우에도 성공으로 처리한다.",
            operationId = "ACCOUNT-DEVICE-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = com.tikit.backend.common.api.ApiResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"code\":\"SU\",\"message\":\"OK\",\"data\":null}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"empty\"}]}"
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
    })
    @DeleteMapping("/{deviceUid}")
    public ApiResponse<Void> delete(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String deviceUid
    ) {
        long userId = parseUserId(jwt);
        accountDeviceService.deleteIdempotent(userId, deviceUid);
        return ApiResponse.ok(null);
    }

    /**
     * JWT sub를 userId로 파싱한다.
     */
    private long parseUserId(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null) {
            throw new
                    com.tikit.backend.common.api.ApiException(com.tikit.backend.common.api.ErrorCode.ERR_UNAUTHORIZED);
        }
        try {
            return Long.parseLong(jwt.getSubject());
        } catch (NumberFormatException e) {
            throw new
                    com.tikit.backend.common.api.ApiException(com.tikit.backend.common.api.ErrorCode.ERR_UNAUTHORIZED);
        }
    }
}