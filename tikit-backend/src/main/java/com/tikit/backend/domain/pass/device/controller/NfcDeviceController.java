package com.tikit.backend.domain.pass.device.controller;


import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.pass.device.dto.*;
import com.tikit.backend.domain.pass.device.service.NfcDeviceService;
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
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.*;

/**
 * NFC 장비 등록/토큰 재발급 API Controller
 * */
@Tag(name = "Device", description = "NFC 장비 등록/토큰 재발급 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/devices")
public class NfcDeviceController {

    private final NfcDeviceService nfcDeviceService;

    @Operation(
            summary = "기기 프로비저닝",
            description = "기기가 deviceUid+signature로 서명 인증을 수행하여 authToken을 발급받는다.",
            operationId = "DEVICE-00"
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceProvisionResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceUid\":\"ESP32-UID-XYZ\",\"authToken\":\"RAW_DEVICE_TOKEN\",\"issuedAt\":\"2026-02-04T10:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"signature\",\"reason\":\"empty\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "서명 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "unauthorized",
                                    value = "{\"code\":\"ERR_UNAUTHORIZED\",\"message\":\"인증 실패 / 토큰 만료\",\"errors\":[{\"field\":\"signature\",\"reason\":\"invalid\"}]}"
                  )
                  )
                  ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "기기 키 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"key_not_found\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "이미 프로비저닝됨",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"already_provisioned\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/provision")
    public ApiResponse<NfcDeviceProvisionResponse> provision(
            @Valid @RequestBody NfcDeviceProvisionRequest req
    ) {
        return ApiResponse.ok(nfcDeviceService.provision(req));
    }

    /**
     * 장비 등록.
     *
     * <p>요청 사용자 = 기기 소유자로 고정된다.</p>
     */
    @Operation(
            summary = "장비 등록",
            description = "장비 정보를 등록하고 소유자용 출입증(nfcUuid)을 발급한다.",
            operationId = "DEVICE-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceRegisterResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceId\":3001,\"name\":\"기숙사 정문\",\"deviceUid\":\"ESP32-UID-XYZ\",\"status\":\"ACTIVE\",\"ownerUserId\":1001,\"locationName\":\"본관 1층 로비\",\"locationAddr\":\"부산광역시 ...\",\"securityContact\":\"01012345678\",\"note\":\"야간에는 출입 제한\",\"createdAt\":\"2026-02- 04T10:00:00\",\"nfcUuid\":\"NFC-UUID-XYZ\",\"ownerPassId\":8001}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"duplicate\"}]}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"ownerCardId\",\"reason\":\"not_owner\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = {
                                    @ExampleObject(
                                            name = "not_provisioned",
                                            value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"not_provisioned\"}]}"
                                    ),
                                    @ExampleObject(
                                    name = "owner_not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"ownerUserId\",\"reason\":\"not_found\"}]}"
                                    )
                            }
                    )
            )
    })
    @PostMapping
    public ApiResponse<NfcDeviceRegisterResponse> register(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody NfcDeviceRegisterRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceService.register(userId, req));
    }

    /**
     * 장비 인증 토큰 재발급.
     *
     * <p>기기 소유자만 재발급 가능</p>
     */
    @Operation(
            summary = "장비 인증 토큰 재발급",
            description = "장비 인증 토큰을 재발급한다. 기존 토큰은 즉시 폐기된다.",
            operationId = "DEVICE-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceTokenReissueResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceId\":3001,\"authToken\":\"NEW_RAW_DEVICE_TOKEN\",\"reissuedAt\":\"2026-02-04T10:10:00\"}"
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
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"deviceId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/{deviceId}/token/reissue")
    public ApiResponse<NfcDeviceTokenReissueResponse> reissueToken(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long deviceId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(nfcDeviceService.reissueToken(userId, deviceId));
    }


    /* 내부 사용 메서드 */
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
