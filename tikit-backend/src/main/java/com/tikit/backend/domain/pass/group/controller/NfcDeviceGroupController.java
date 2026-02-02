package com.tikit.backend.domain.pass.group.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupCreateRequest;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupCreateResponse;
import com.tikit.backend.domain.pass.group.service.NfcDeviceGroupService;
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
 * NFC 권한 그룹 관리 API Controller.
 */
@Tag(name = "DeviceGroup", description = "NFC 권한 그룹 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/device-groups")
public class NfcDeviceGroupController {

    private final NfcDeviceGroupService nfcDeviceGroupService;

    /**
     * 권한 그룹 생성.
     *
     * <p>요청 사용자 = 그룹 소유자로 고정된다.</p>
     */
    @Operation(
            summary = "권한 그룹 생성",
            description = "권한 그룹을 생성한다.",
            operationId = "GROUP-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceGroupCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"groupId\":2001,\"name\":\"A\",\"ownerUserId\":1001,\"createdAt\":\"2026-02-01T22:30:00\"}"
                            )
                    )
            ),
        @io.swagger.v3.oas.annotations.responses.ApiResponse(
                responseCode = "400", description = "요청값 검증 실패/중복",
                content = @Content(
                        schema = @Schema(implementation = ErrorResponse.class),
                        examples = @ExampleObject(
                                name = "validation",
                                value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"name\",\"reason\":\"duplicate\"}]}"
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
                                value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"ownerUserId\",\"reason\":\"not_found\"}]}"
                        )
                )
        ),
    })
    @PostMapping
    public ApiResponse<NfcDeviceGroupCreateResponse> create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody NfcDeviceGroupCreateRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceGroupService.create(userId, req));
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