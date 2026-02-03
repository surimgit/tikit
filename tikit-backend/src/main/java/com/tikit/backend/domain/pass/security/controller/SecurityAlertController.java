package com.tikit.backend.domain.pass.security.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.pass.security.dto.SecurityAlertDetailResponse;
import com.tikit.backend.domain.pass.security.dto.SecurityAlertListResponse;
import com.tikit.backend.domain.pass.security.service.SecurityAlertService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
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
 * 보안 알림 조회 API Controller
 * */
@Tag(name = "SecurityAlert", description = "보안 알림 조회 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/security/alerts")
public class SecurityAlertController {

    private final SecurityAlertService securityAlertService;

    /**
     * 보안 알림 목록 조회
     *
     * <p>접근 범위 : 기기소유자 / 보안팀 멤버/ 출입증 소유자</p>
     * */
    @Operation(
            summary = "보안 알림 목록 조회",
            description = "보안 알림 목록을 조회한다.",
            operationId = "SEC-ALERT-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = SecurityAlertListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"items\":[{\"alertId\":9001,\"title\":\"보안 알림\",\"message\":\"허가되지 않은 기기 태깅 감지. 카드ID=5001, 기기=기숙사 정문, 위치=본관 1층, 폐기된그룹토큰=12\",\"ownerUserId\":1001,\"deviceId\":3001,\"deviceName\":\"기숙사 정문\",\"locationName\":\"본관 1층\",\"groupId\":2001,\"cardId\":5001,\"passOwnerUserId\":1101,\"revokedCount\":12,\"severity\":\"HIGH\",\"createdAt\":\"2026-02-01T09:10:00\"}],\"page\":0,\"size\":20,\"totalElements\":1,\"totalPages\":1}"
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
            )
    })
    @GetMapping
    public ApiResponse<SecurityAlertListResponse> list(
            @AuthenticationPrincipal Jwt jwt,

            @Parameter(description = "페이지 (0부터)", example = "0")
            @RequestParam(required = false, defaultValue = "0")
            Integer page,

            @Parameter(description = "페이지 크기 (최대 50)", example = "20")
            @RequestParam(required = false, defaultValue = "20")
            Integer size
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(securityAlertService.list(userId, page, size));
    }

    /**
     * 보안 알림 상세 조회
     *
     * <p>접근 범위 : 기기 소유자 / 보안팀 멤버 / 출입증 소유자</p>
     * */
    @Operation(
            summary = "보안 알림 상세 조회",
            description = "보안 알림 ID로 상세 정보를 조회한다.",
            operationId = "SEC-ALERT-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = SecurityAlertDetailResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"alertId\":9001,\"title\":\"보안 알림\",\"message\":\"허가되지 않은 기기 태깅 감지. 카드ID=5001, 기기=기숙사 정문, 위치=본관 1층, 폐기된그룹토큰=12\",\"ownerUserId\":1001,\"deviceId\":3001,\"deviceUid\":\"DEVICE-UID-123\",\"deviceName\":\"기숙사 정문\",\"locationName\":\"본관 1층\",\"groupId\":2001,\"cardId\":5001,\"passOwnerUserId\":1101,\"nfcUuid\":\"NFC-UUID-XYZ\",\"revokedCount\":12,\"severity\":\"HIGH\",\"relatedUrl\":\"/api/v1/security/alerts/9001\",\"createdAt\":\"2026-02-01T09:10:00\"}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"alertId\",\"reason\":\"not_allowed\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\": [{\"field\":\"alertId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @GetMapping("/{alertId}")
    public ApiResponse<SecurityAlertDetailResponse> detail(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long alertId
    ){
        long userId = parseUserId(jwt);

        return ApiResponse.ok(securityAlertService.detail(userId, alertId));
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
