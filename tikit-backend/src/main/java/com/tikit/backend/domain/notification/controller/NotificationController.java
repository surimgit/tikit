package com.tikit.backend.domain.notification.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.notification.dto.NotificationDeleteAllResponse;
import com.tikit.backend.domain.notification.dto.NotificationDetailResponse;
import com.tikit.backend.domain.notification.dto.NotificationListResponse;
import com.tikit.backend.domain.notification.dto.NotificationReadAllRequest;
import com.tikit.backend.domain.notification.dto.NotificationReadAllResponse;
import com.tikit.backend.domain.notification.service.NotificationCommandService;
import com.tikit.backend.domain.notification.service.NotificationQueryService;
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

import java.time.OffsetDateTime;

/**
 * 알림 조회 API Controller
 * */
@Tag(name = "Notification", description = "알림 조회 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/notifications")
public class NotificationController {
    private final NotificationQueryService notificationQueryService;
    private final NotificationCommandService notificationCommandService;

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
                    content = @Content(
                            schema = @Schema(implementation = NotificationListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"items\":[{\"notificationId\":5001,\"type\":\"CARD_UPDATED\",\"title\":\"명함 업데이트\",\"body\":\"이름이 변경됨\",\"isRead\":false,\"createdAt\":\"2026-01-15T15:00:00Z\",\"targetType\":\"WALLET_CARD\",\"targetId\":1001,\"targetKey\":null}],\"unreadCount\":3,\"page\":0,\"size\":20,\"totalElements\":12,\"totalPages\":1}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\"}"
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
                    responseCode = "500", description = "서버 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "internal",
                                    value = "{\"code\":\"ERR_INTERNAL\",\"message\":\"서버 오류\"}"
                            )
                    )
            )
    })
    @GetMapping
    public ApiResponse<NotificationListResponse> list(
            @AuthenticationPrincipal Jwt jwt,

            @Parameter(description = "미읽음만 조회", example = "true")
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
     * 알림 모두 읽음 처리.
     */
    @Operation(
            summary = "알림 모두 읽음 처리",
            description = "upToOccurredAt(포함)까지 발생한 알림을 읽음 처리한다. 값이 없으면 전체 처리.",
            operationId = "NOTI-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NotificationReadAllResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"updatedCount\":12,\"appliedUpToOccurredAt\":\"2026-01-15T18:00:00+09:00\",\"serverTime\":\"2026-01-15T18:00:00+09:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\"}"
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
                    responseCode = "500", description = "서버 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "internal",
                                    value = "{\"code\":\"ERR_INTERNAL\",\"message\":\"서버 오류\"}"
                            )
                    )
            )
    })
    @PostMapping("/read-all")
    public ApiResponse<NotificationReadAllResponse> readAll(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody(required = false) NotificationReadAllRequest
                    request
    ) {
        long userId = parseUserId(jwt);
        OffsetDateTime upTo = (request == null) ? null :
                request.upToOccurredAt();
        NotificationReadAllResponse response = notificationCommandService.readAll(userId, upTo);
        return ApiResponse.ok(response);
    }


    /**
     * 알림 전체 삭제.
     */
    @Operation(
            summary = "알림 전체 삭제",
            description = "upToOccurredAt(포함)까지 발생한 알림만 삭제한다. 값이 없으면 전체 삭제.",
            operationId = "NOTI-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NotificationDeleteAllResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"deletedCount\":20,\"appliedUpToOccurredAt\":\"2026-01-15T18:00:00+09:00\",\"serverTime\":\"2026-01-15T18:10:00+09:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\"}"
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
                    responseCode = "500", description = "서버 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "internal",
                                    value = "{\"code\":\"ERR_INTERNAL\",\"message\":\"서버 오류\"}"
                            )
                    )
            )
    })
    @DeleteMapping
    public ApiResponse<NotificationDeleteAllResponse> deleteAll(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam(required = false) OffsetDateTime upToOccurredAt
    ) {
        long userId = parseUserId(jwt);
        NotificationDeleteAllResponse response =
                notificationCommandService.deleteAll(userId, upToOccurredAt);
        return ApiResponse.ok(response);
    }

    /**
     * 알림 상세 조회.
     */
    @Operation(
            summary = "알림 상세 조회",
            description = "알림 ID로 알림 상세 정보를 조회한다.",
            operationId = "NOTI-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = NotificationDetailResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"notificationId\":5001,\"type\":\"CARD_UPDATED\",\"title\":\"명함 업데이트\",\"body\":\"회사명이 변경됨\",\"isRead\":false,\"createdAt\":\"2026-01-15T15:00:00Z\",\"readAt\":null,\"targetType\":\"WALLET_CARD\",\"targetId\":1001,\"payload\":{}}"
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
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @GetMapping("/{notificationId}")
    public ApiResponse<NotificationDetailResponse> detail(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long notificationId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(notificationQueryService.detail(userId, notificationId));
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
