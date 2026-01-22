package com.tikit.backend.domain.domain.card.controller;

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
 * 내 명함 API 컨트롤러
 *
 * <p>
 *     내가 소유한 명함을 생성/조회/수정/삭제 한다.
 * </p>
 * */
@Tag(name="MyCard",description = "내 명함 관리 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/my-cards")
public class MyCardController {
    private final MyCardService myCardService;

    @Operation(
            summary = "내 명함 목록 조회",
            description = "내가 소유한 명함 목록을 조회한다.",
            operationId = "MY-01",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardListResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping
    public ApiResponse<MyCardListResponse> listMyCards(@AuthenticationPrincipal Jwt jwt) {
        long userId = parseUserId(jwt);

        return ApiResponse.ok(myCardService.listMyCards(userId));
    }

    @Operation(
            summary = "내 명함 생성",
            description = "새 명함을 생성한다.",
            operationId = "MY-02",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardCreateResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping
    public ApiResponse<MyCardCreateResponse> createMyCard(
            @AuthenticationPrincipal Jwt jwt,@Valid @RequestBody MyCardCreateRequest req
    ){
        long userId = parseUserId(jwt);

        return ApiResponse.ok(myCardService.createMyCard(userId, req));
    }

    @Operation(
            summary = "내 명함 상세 조회",
            description = "내 명함 상세 정보를 조회한다.",
            operationId = "MY-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardDetailResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/{cardId}")
    public ApiResponse<MyCardDetailResponse> getMyCard(
            @AuthenticationPrincipal Jwt jwt,@PathVariable Long cardId)
    {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.getMyCard(userId, cardId));
    }

    @Operation(
            summary = "내 명함 수정(PATCH)",
            description = "선택한 명함 정보를 부분 수정한다. 수정 성공 시 해당 명함의 cardUpdateId가 +1 된다.",
            operationId = "MY-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
      )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardPatchResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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

    @Operation(
            summary = "내 명함 삭제",
            description = "선택한 명함을 삭제한다.",
            operationId = "MY-05",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardDeleteResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @DeleteMapping("/{cardId}")
    public ApiResponse<MyCardDeleteResponse> deleteMyCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId)
    {
        long userId = parseUserId(jwt);
        return ApiResponse.ok(myCardService.deleteMyCard(userId, cardId));
    }

    @Operation(
            summary = "대표(메인) 명함 설정",
            description = "앱 시작 시 기본으로 노출될 대표(메인) 명함을 설정한다.",
            operationId = "MY-06",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = MyCardDefaultResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "명함 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PutMapping("/default")
    public ApiResponse<MyCardDefaultResponse> setDefaultCard(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody MyCardDefaultRequest req) {
        long userId = parseUserId(jwt);
        long cardId = req.mainCardId();
        return ApiResponse.ok(myCardService.setDefaultCard(userId, cardId
        ));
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

}
