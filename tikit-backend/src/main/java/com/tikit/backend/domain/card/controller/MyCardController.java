package com.tikit.backend.domain.card.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.card.dto.*;
import com.tikit.backend.domain.card.dto.create.MyCardCreateRequest;
import com.tikit.backend.domain.card.dto.create.MyCardCreateResponse;
import com.tikit.backend.domain.card.service.MyCardService;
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

import java.util.List;

/**
 * 내 명함 API 컨트롤러.
 *
 * <p>내가 소유한 명함 생성/조회/수정/삭제 및 기본 명함 설정을 제공한다.</p>
 */
@Tag(name = "MyCard", description = "내 명함 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/my-cards")
public class MyCardController {

    private final MyCardService myCardService;

    /**
     * MY-01 내 명함 목록 조회.
     */
    @Operation(
            summary = "내 명함 목록 조회",
            description = "내가 소유한 명함 목록을 조회한다.",
            operationId = "MY-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardListResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"cards\":[{\"cardId\":1001,\"nickname\":\"김민수\",\"organization\":\"티킷\",\"position\":\"개발자\"}],\"totalCount\":1}"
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
    public ApiResponse<MyCardListResponse> listMyCards(@AuthenticationPrincipal Jwt jwt) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.listMyCards(userId));
    }

    /**
     * MY-02 내 명함 생성.
     */
    @Operation(
            summary = "내 명함 생성",
            description = "내 명함을 생성한다.",
            operationId = "MY-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"cardId\":1002}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"nickname\",\"reason\":\"empty\"}]}"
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
    @PostMapping
    public ApiResponse<MyCardCreateResponse> createMyCard(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody MyCardCreateRequest req
    ){
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.createMyCard(userId, req));
    }

    /**
     * MY-03 내 명함 상세 조회.
     */
    @Operation(
            summary = "내 명함 상세 조회",
            description = "내 명함 상세 정보를 조회한다.",
            operationId = "MY-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardDetailResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"cardId\":1001,\"nickname\":\"김민수\",\"cardEmail\":\"minsu@sample.com\",\"personPhone\":\"01012345678\",\"organization\":\"티킷\",\"position\":\"개발자\",\"address\":\"부산광역시...\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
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
    @GetMapping("/{cardId}")
    public ApiResponse<MyCardDetailResponse> getMyCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.getMyCard(userId, cardId));
    }

    /**
     * MY-04 내 명함 수정(PATCH).
     */
    @Operation(
            summary = "내 명함 수정",
            description = "선택한 명함 정보를 부분 수정한다. 수정 성공 시 cardUpdateId가 +1 된다.",
            operationId = "MY-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardPatchResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"result\":\"OK\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"nickname\",\"reason\":\"empty\"}]}"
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
                    responseCode = "404", description = "명함 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @PatchMapping("/{cardId}")
    public ApiResponse<MyCardPatchResponse> patchMyCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId,
            @Valid @RequestBody MyCardPatchRequest req
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.patchMyCard(userId, cardId, req));
    }

    /**
     * MY-05 내 명함 삭제.
     */
    @Operation(
            summary = "내 명함 삭제",
            description = "선택한 명함을 삭제한다.",
            operationId = "MY-05",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardDeleteResponse.class),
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
                    responseCode = "404", description = "명함 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @DeleteMapping("/{cardId}")
    public ApiResponse<MyCardDeleteResponse> deleteMyCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.deleteMyCard(userId, cardId));
    }

    /**
     * MY-06 기본 명함 설정.
     */
    @Operation(
            summary = "기본 명함 설정",
            description = "앱 시작 시 기본으로 표시될 명함을 설정한다.",
            operationId = "MY-06",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = MyCardDefaultResponse.class),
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
                    responseCode = "404", description = "명함 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\"}"
                            )
                    )
            )
    })
    @PutMapping("/default")
    public ApiResponse<MyCardDefaultResponse> setDefaultCard(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody MyCardDefaultRequest req
    ) {
        long userId = parseUserId(jwt);
        long cardId = req.mainCardId();
        return ApiResponse.ok(myCardService.setDefaultCard(userId, cardId));
    }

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

    /**
     * MY-07 내 명함 히스토리 조회.
     */
    @Operation(
            summary = "내 명함 히스토리 조회",
            description = "해당 명함의 수정 내역(History)을 최신순으로 조회한다.",
            operationId = "MY-07",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = CardHistoryResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음 (혹은 내 명함 아님)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/{cardId}/history")
    public ApiResponse<List<CardHistoryResponse>> getCardHistory(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId
    ) {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.getCardHistory(userId, cardId));
    }
}
