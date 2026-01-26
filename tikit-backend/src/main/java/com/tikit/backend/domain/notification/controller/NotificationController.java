package com.tikit.backend.domain.notification.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.domain.notification.dto.NotificationListResponse;
import com.tikit.backend.domain.notification.service.NotificationQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.ErrorResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * 알림 조회 API Controller
 * */
@Tag(name = "Notification", description = "알림 조회 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationQueryService notificationQueryService;

    /**
     * 알림 목록 조회
     *
     * <p>onlyUnread=true인 경우 미읽음 알림만 조회한다.</p>
     * */
    @Operation(
            summary = "알림 목록 조회",
            description =
                    """
                    사용자 알림 목록을 조회한다. onlyUnread=true면 미읽음만 조회한다.
                      related_url 규칙:{TARGET_TYPE}:{TARGET_ID}
                      예) WALLET_CARD:1001
                      TARGET_ID는 숫자(Long)만 허용
                    """,
            operationId = "NOTI-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation
                            = NotificationListResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(schema = @Schema(implementation
                            = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation
                            = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "500", description = "서버 오류",
                    content = @Content(schema = @Schema(implementation
                            = ErrorResponse.class))
                )
    })
    @GetMapping
    public ApiResponse<NotificationListResponse> list(
            @AuthenticationPrincipal Jwt jwt,

            @Parameter(description = "안 읽음만 조회", example = "true")
            @RequestParam(required = false, defaultValue = "false")
            Boolean onlyUnread,

            @Parameter(description = "페이지(0부터)", example = "0")
            @RequestParam(required = false, defaultValue = "0")
            Integer page,

            @Parameter(description = "페이지 크기(최대 50)", example = "20")
            @RequestParam(required = false, defaultValue = "20")
            Integer size
            ){
        long userId = parseUserId(jwt);
        NotificationListResponse response = notificationQueryService.list(userId, onlyUnread, page, size);
        return ApiResponse.ok(response);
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
