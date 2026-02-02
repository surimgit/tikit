package com.tikit.backend.domain.user.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.user.dto.*;
import com.tikit.backend.domain.user.service.MeService;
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
 * 사용자 정보 API 컨트롤러.
 */
@Tag(name = "User", description = "사용자정보/FCM 설정 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/users/me")
public class MeController {

    private final MeService meService;

    /**
     * USER-01 사용자정보 조회.
     */
    @Operation(
            summary = "사용자정보 조회",
            description = "Access Token(JWT) sub(userId) 기반으로 사용자정보를 조회한다.",
            operationId = "USER-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = UserMeResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"userId\":12,\"loginId\":\"minsu\",\"name\":\"김민수\",\"email\":\"minsu@sample.com\",\"phoneNumber\":\"01012345678\",\"provider\":\"GENERAL\",\"deviceUuid\":\"DEVICE-UUID\",\"mainCardId\":1001,\"isAdmin\":false}"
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
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @GetMapping
    public ApiResponse<UserMeResponse> me(@AuthenticationPrincipal Jwt jwt) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(meService.getMe(userId));
    }

    /**
     * USER-02 사용자정보 수정(PATCH).
     */
    @Operation(
            summary = "사용자정보 수정",
            description = "수정 필드만 입력하면 해당 값만 반영된다.",
            operationId = "USER-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = UserMePatchResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"result\":\"OK\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"phoneNumber\",\"reason\":\"invalid\"}]}"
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
                    responseCode = "409", description = "중복/충돌",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"phoneNumber\",\"reason\":\"duplicate\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @PatchMapping
    public ApiResponse<UserMePatchResponse> patchMe(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody UserMePatchRequest request
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(meService.patchMe(userId, request));
    }

    /**
     * USER-03 FCM 토큰 등록/갱신.
     */
    @Operation(
            summary = "FCM 토큰 등록/갱신",
            description = "로그인한 사용자 FCM 토큰을 등록/갱신한다.",
            operationId = "USER-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = FcmTokenResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"result\":\"OK\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"fcmToken\",\"reason\":\"required\"}]}"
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
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @PutMapping("/fcm-token")
    public ApiResponse<FcmTokenResponse> upsertFcmToken(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody FcmTokenRequest request
    ) {
        long userId = parseUserId(jwt);
        meService.updateFcmToken(userId, request);
        return ApiResponse.ok(new FcmTokenResponse("OK"));
    }

    /**
     * USER-04 회원 탈퇴(하드 삭제).
     */
    @Operation(
            summary = "회원 탈퇴",
            description = """
                      인증된 사용자 계정을 하드 삭제한다.
                      users 삭제 시 FK CASCADE로 cards/relations/notifications/wallet_sync_state 등이 함께 삭제된다.
                      refresh_tokens도 삭제된다.
                      """,
            operationId = "USER-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "탈퇴 완료",
                    content = @Content(
                            schema = @Schema(implementation = UserWithdrawResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"result\":\"OK\"}"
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
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"userId\",\"reason\":\"not_found(withDraw)\"}]}"
                            )
                    )
            )
    })
    @DeleteMapping
    public ApiResponse<UserWithdrawResponse> withdraw(
            @AuthenticationPrincipal Jwt jwt
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(meService.withdraw(userId));
    }

    /**
     * JWT sub를 userId로 파싱한다.
     */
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
