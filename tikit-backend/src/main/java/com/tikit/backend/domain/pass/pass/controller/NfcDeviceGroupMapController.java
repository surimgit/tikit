package com.tikit.backend.domain.pass.pass.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceDeviceGroupListResponse;
import com.tikit.backend.domain.pass.group.dto.NfcDeviceGroupDeviceListResponse;
import com.tikit.backend.domain.pass.pass.dto.NfcDeviceGroupMapCreateResponse;
import com.tikit.backend.domain.pass.pass.dto.NfcDeviceGroupMapDeleteResponse;
import com.tikit.backend.domain.pass.pass.service.NfcDeviceGroupMapService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

/**
 * 권한 그룹-기기 매핑 관리 API Controller.
 */
@Tag(name = "DeviceGroupMap", description = "권한 그룹/기기 매핑 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1")
public class NfcDeviceGroupMapController {

    private final NfcDeviceGroupMapService nfcDeviceGroupMapService;

    /**
     * 그룹에 기기 매핑 추가.
     */
    @Operation(
            summary = "그룹-기기 매핑 추가",
            description = "권한 그룹에 기기를 매핑한다.",
            operationId = "MAP-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceGroupMapCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"groupId\":2001,\"deviceId\":3001,\"mapped\":true,\"mappedAt\":\"2026-02-01T11:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값/중복 매핑",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "duplicate",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"mapping\",\"reason\":\"duplicate\"}]}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_owner\"}]}"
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
        @PostMapping("/device-groups/{groupId}/devices/{deviceId}")
        public ApiResponse<NfcDeviceGroupMapCreateResponse> mapDevice(
                @AuthenticationPrincipal Jwt jwt,
                @PathVariable Long groupId,
                @PathVariable Long deviceId
        ) {
            long userId = parseUserId(jwt);
            return ApiResponse.ok(nfcDeviceGroupMapService.mapDevice(userId, groupId, deviceId));
        }

    /**
     * 그룹에 기기 매핑 삭제.
     */
    @Operation(
            summary = "그룹-기기 매핑 삭제",
            description = "권한 그룹에서 기기를 매핑 해제한다.",
            operationId = "MAP-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceGroupMapDeleteResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"groupId\":2001,\"deviceId\":3001,\"unmapped\":true,\"unmappedAt\":\"2026-02-01T11:05:00\"}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_owner\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상/매핑 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"mapping\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @DeleteMapping("/device-groups/{groupId}/devices/{deviceId}")
    public ApiResponse<NfcDeviceGroupMapDeleteResponse> unmapDevice(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long groupId,
            @PathVariable Long deviceId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceGroupMapService.unmapDevice(userId, groupId, deviceId));
    }

    /**
     * 그룹 기준 기기 목록 조회.
     */
    @Operation(
            summary = "그룹별 기기 목록 조회",
            description = "권한 그룹에 매핑된 기기 목록을 조회한다.",
            operationId = "MAP-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceGroupDeviceListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"groupId\":2001,\"devices\":[{\"deviceId\":3001,\"name\":\"기숙사 정문\",\"deviceUid\":\"DEVICE-UID-XYZ\",\"locationName\":\"본관 1층 로비\",\"status\":\"ACTIVE\"}],\"total\":1}"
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
    @GetMapping("/device-groups/{groupId}/devices")
    public ApiResponse<NfcDeviceGroupDeviceListResponse> listDevicesByGroup(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long groupId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceGroupMapService.listDevicesByGroup(userId, groupId));
    }

    /**
     * 기기 기준 그룹 목록 조회.
     */
    @Operation(
            summary = "기기별 그룹 목록 조회",
            description = "기기에 매핑된 권한 그룹 목록을 조회한다.",
            operationId = "MAP-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceDeviceGroupListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceId\":3001,\"groups\":[{\"groupId\":2001,\"name\":\"A\"},{\"groupId\":2002,\"name\":\"B\"}],\"total\":2}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(
                            examples = @ExampleObject(name = "unauthorized", value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "forbidden",
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_owner\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_found\"}]}"

                            )
                    )
            )
    })
    @GetMapping("/devices/{deviceId}/device-groups")
    public ApiResponse<NfcDeviceDeviceGroupListResponse> listGroupsByDevice(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long deviceId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceGroupMapService.listGroupsByDevice(userId, deviceId));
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