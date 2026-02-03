package com.tikit.backend.domain.pass.pass.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.pass.dto.PassAdminIssueRequest;
import com.tikit.backend.domain.pass.pass.dto.PassAdminIssueResponse;
import com.tikit.backend.domain.pass.pass.dto.PassAdminRevokeRequest;
import com.tikit.backend.domain.pass.pass.dto.PassAdminRevokeResponse;
import com.tikit.backend.domain.pass.pass.service.AdminPassService;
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

@Tag(name = "AdminPass", description = "관리자 출입 권한 발급/회수 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/pass/admin")
public class AdminPassController {

    private final AdminPassService adminPassService;

    @Operation(
            summary = "관리자 임시 출입증 발급",
            description = "관리자가 교환된 사용자에게 임시 출입 권한을 발급한다.",
            operationId = "PASS-ADMIN-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses(value = {
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassAdminIssueResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"passId\":7001,\"status\":\"ACTIVE\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "missing_targetUserId",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"targetUserId\",\"reason\":\"required\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "missing_targetCardId",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"targetCardId\",\"reason\":\"required\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "missing_group_or_device",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"groupId/deviceId\",\"reason\":\"required\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "end_before_start",
                                            value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"endAt\",\"reason\":\"before_start\"}]}"
                                    )
                            }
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
                            examples = {
                                    @ExampleObject(
                                            name = "not_admin",
                                            value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"adminUserId\",\"reason\":\"not_admin\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "not_linked",
                                            value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"relation\",\"reason\":\"not_linked\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "not_owner",
                                            value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"targetCardId\",\"reason\":\"not_owner\"}]}"
                                    )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "targetUser_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"targetUserId\",\"reason\":\"not_found\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "targetCard_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"targetCardId\",\"reason\":\"not_found\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "group_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"groupId\",\"reason\":\"not_found\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "device_not_found",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_found\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "device_no_group",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"no_group\"}]}"
                                    )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "충돌",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "device_multi_group",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"multiple_groups\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/passes")
    public ApiResponse<PassAdminIssueResponse> issue(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody PassAdminIssueRequest req
    ) {
        long adminUserId = parseUserId(jwt);
        return ApiResponse.ok(adminPassService.issue(adminUserId, req));
    }

    @Operation(
            summary = "관리자 출입 권한 회수",
            description = "관리자가 발급한 임시 출입 권한을 회수한다.",
            operationId = "PASS-ADMIN-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = PassAdminRevokeResponse.class),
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
                    responseCode = "403", description = "권한 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "not_admin",
                                            value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"adminUserId\",\"reason\":\"not_admin\"}]}"
                                    ),
                                    @ExampleObject(
                                            name = "not_issuer",
                                            value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"passId\",\"reason\":\"not_issuer\"}]}"
                                    )
                            }
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "pass_not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"passId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/passes/{passId}/revoke")
    public ApiResponse<PassAdminRevokeResponse> revoke(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable long passId,
            @Valid @RequestBody PassAdminRevokeRequest req
    ) {
        long adminUserId = parseUserId(jwt);
        return ApiResponse.ok(adminPassService.revoke(adminUserId, passId, req));
    }

    /* 내부 사용 메서드 */

    /**
     * Jwt 파싱 메서드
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