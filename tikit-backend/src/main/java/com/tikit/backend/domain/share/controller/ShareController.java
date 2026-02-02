package com.tikit.backend.domain.share.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.share.dto.*;
import com.tikit.backend.domain.share.service.ShareService;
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

@Tag(name = "Share", description = "명함 공유/수신 요청 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/shares")
public class ShareController {

    private final ShareService shareService;

    /**
     * 명함 공유 코드 생성
     */
    @Operation(
            summary = "명함 공유 코드 생성",
            description = "내 명함을 공유할 수 있는 코드를 생성한다.",
            operationId = "SHARE-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ShareCodeCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"shareCode\":1234,\"myCardId\":12345,\"expiresAt\":\"2026-01-16T00:00:00\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"myCardId\",\"reason\":\"required\"}]}"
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
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"myCardId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/codes")
    public ApiResponse<ShareCodeCreateResponse> createShareCode(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ShareCodeCreateRequest request
    ){
        long userId = parseUserId(jwt);
        var res = shareService.createShareCode(userId,request.myCardId());
        return ApiResponse.ok(new ShareCodeCreateResponse(res.shareCode(), res.myCardId(), res.expiresAt()));
    }

    /**
     * 공유 코드로 명함 받기
     */
    @Operation(
            summary = "공유 코드로 명함 받기",
            description = "공유 코드를 입력해 명함 수신 요청을 생성한다.",
            operationId = "SHARE-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ShareRedeemResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"requestId\":\"req_k8F3sL2pQ9xT1aB7cD0e\",\"status\":\"PENDING\"}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"shareCode\",\"reason\":\"required\"}]}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"shareCode\",\"reason\":\"self_not_allowed\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"shareCode\",\"reason\":\"not_found\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복/충돌",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"shareRequest\",\"reason\":\"already_pending\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/codes/{shareCode}/redeem")
    public ApiResponse<ShareRedeemResponse> redeem(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable int shareCode
    ){
        long userId = parseUserId(jwt);
        var res = shareService.redeemShareCode(userId,shareCode);

        return ApiResponse.ok(new ShareRedeemResponse(res.requestId(),res.status()));
    }

    /**
     * 공유 명함 수신 승인/거절
     */
    @Operation(
            summary = "공유 명함 수신 승인/거절",
            description = "공유 코드로 생성된 수신 요청을 승인 또는 거절한다.",
            operationId = "SHARE-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(
                            schema = @Schema(implementation = ShareDecisionResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"requestId\":\"req_k8F3sL2pQ9xT1aB7cD0e\",\"status\":\"ACCEPTED\",\"walletUpdateId\":42}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"decision\",\"reason\":\"required(decideRequest)\"}]}"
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
                                    value = "{\"code\":\"ERR_FORBIDDEN\",\"message\":\"권한 없음\",\"errors\":[{\"field\":\"requestId\",\"reason\":\"self_not_allowed\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"requestId\",\"reason\":\"not_found(decideRequest)\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복/충돌",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"request\",\"reason\":\"already_processed\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/requests/{requestId}/decision")
    public ApiResponse<ShareDecisionResponse> decision(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String requestId,
            @Valid @RequestBody ShareDecisionRequest request
    ){
        long userId = parseUserId(jwt);
        var res = shareService.decideRequest(userId,requestId,request.decision());

        return ApiResponse.ok(new ShareDecisionResponse(
                res.requestId(),res.status(),res.walletUpdateId()
        ));
    }

    /**
     * 내 명함 공유 요청 생성
     *
     * <p>baseCardId가 없으면 no-op로 200 OK 반환된다.</p>
     */
    @Operation(
            summary = "내 명함 공유 요청 생성",
            description = """
                  baseCardId를 기준으로 연결된 사용자(owner)에게
                  newCardId를 공유하는 요청을 생성한다.
                  baseCardId가 없으면 no-op로 200 OK 반환된다.
                  """,
            operationId = "SHARE-NEW-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "요청 생성/스킵 결과",
                    content = @Content(
                            schema = @Schema(implementation = NewCardShareCreateResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"requestCount\":5,\"skippedCount\":2}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"CardId\",\"reason\":\"required\"}]}"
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
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"baseCardId\",\"reason\":\"not_found\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/requests/new-card")
    public ApiResponse<NewCardShareCreateResponse> createNewCardShareRequests(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody NewCardShareRequest req
    ){
        long userId = parseUserId(jwt);
        //baseCardId 미선택이면 no-op
        if(req == null || req.baseCardId() == null){
            return ApiResponse.ok(new NewCardShareCreateResponse(0,0));
        }

        var res = shareService.createNewCardShareRequests(
            userId,req.baseCardId(),req.newCardID()
        );
        return ApiResponse.ok(new NewCardShareCreateResponse(res.requestCount(),res.skippedCount()));
    }
    /**
     * 내 명함 공유 요청 승인/거절
     */
    @Operation(
            summary = "내 명함 공유 요청 승인/거절",
            description = """
                내 명함 공유 요청을 승인하거나 거절한다.
                ACCEPT 시 관계를 생성하고 wallet_sync_state를 갱신한다.
                """,
            operationId = "SHARE-NEW-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    ) @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "결정 결과",
                    content = @Content(
                            schema = @Schema(implementation = NewCardShareDecisionResponse.class),
                            examples = @ExampleObject(
                                    name = "success",
                                    value = "{\"requestId\":\"newreq_xxxxx\",\"status\":\"ACCEPTED\",\"walletUpdateId\":12}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 검증 실패",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "validation",
                                    value = "{\"code\":\"ERR_VALIDATION\",\"message\":\"요청 값이 올바르지 않습니다.\",\"errors\":[{\"field\":\"decision\",\"reason\":\"required(decideNewCardShare)\"}]}"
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
                    responseCode = "404", description = "요청 없음",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "not_found",
                                    value = "{\"code\":\"ERR_NOT_FOUND\",\"message\":\"대상 없음\",\"errors\":[{\"field\":\"requestId\",\"reason\":\"not_found(decideNewCardShare)\"}]}"
                            )
                    )
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복/이미 처리됨",
                    content = @Content(
                            schema = @Schema(implementation = ErrorResponse.class),
                            examples = @ExampleObject(
                                    name = "conflict",
                                    value = "{\"code\":\"ERR_CONFLICT\",\"message\":\"중복 / 충돌\",\"errors\":[{\"field\":\"request\",\"reason\":\"already_processed\"}]}"
                            )
                    )
            )
    })
    @PostMapping("/requests/new-card/{requestId}/decision")
    public ApiResponse<NewCardShareDecisionResponse> decideNewCardShareRequest(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable String requestId,
            @Valid @RequestBody NewCardShareDecisionRequest req
    ){
        long userId = parseUserId(jwt);
        var res = shareService.decideNewCardShareRequests(userId,requestId,req.decision());

        return ApiResponse.ok(res);
    }


    //jwt 토큰 파싱 메서드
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
