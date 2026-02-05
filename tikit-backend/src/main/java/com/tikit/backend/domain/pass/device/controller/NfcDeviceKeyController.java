package com.tikit.backend.domain.pass.device.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceKeyRegisterRequest;
import com.tikit.backend.domain.pass.device.dto.NfcDeviceKeyRegisterResponse;
import com.tikit.backend.domain.pass.device.service.NfcDeviceKeyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "DeviceKey", description = "NFC 기기 공개키 등록 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/devices/keys")
public class NfcDeviceKeyController {

    private final NfcDeviceKeyService nfcDeviceKeyService;

    /**
     * 기기 공개키 등록.
     *
     * <p>보안팀/관리자 용도로 사용한다.</p>
     */
    @Operation(
            summary = "기기 공개키 등록",
            description = "deviceUid에 해당하는 기기 공개키(PEM)를 등록한다.",
            operationId = "DEVICE-KEY-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NfcDeviceKeyRegisterResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deviceUid\":\"ESP32-UID-XYZ\",\"active\":true,\"createdAt\":\"2026-02-04T10:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"publicKeyPem\",\"reason\":\"empty\"}]}"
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
                    responseCode = "409", description = "중복 등록",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"deviceUid\",\"reason\":\"duplicate\"}]}"
                            )
                    )
            )
    })
    @PostMapping
    public ApiResponse<NfcDeviceKeyRegisterResponse> register(@Valid @RequestBody NfcDeviceKeyRegisterRequest req) {
            return ApiResponse.ok(nfcDeviceKeyService.register(req));
    }
}