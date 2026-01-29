package com.tikit.backend.domain.share.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.share.dto.*;
import com.tikit.backend.domain.share.service.ShareService;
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

@Tag(name = "Share",description = "단체 공유/수신 요청 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/shares")
public class ShareController {

    private final ShareService shareService;

    /**
     * 단체 공유 코드 생성
     * */
    @Operation(
            summary = "단체 공유 코드 생성",
            description = "내 명함을 여러 사람에게 공유할 수 있는 코드를 생성한다.",
            operationId = "SHARE-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = ShareCodeCreateResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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
                    content = @Content(schema = @Schema(implementation = ShareRedeemResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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
     * 신규 명함 수신 수락/거절
     * */
    @Operation(
            summary = "신규 명함 수신 수락/거절",
            description = "공유 코드로 생성된 수신 요청을 수락 또는 거절한다.",
            operationId = "SHARE-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = ShareDecisionResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청값 검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복/충돌",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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
     * 새 명함 공유 요청 생성
     *
     * <p>baseCardId가 없으면 no-op으로 200 OK 반환한다.</p>
     */
    @Operation(
            summary = "새 명함 공유 요청 생성",
            description = """
                  baseCardId를 기준으로 연결된 사용자(owner)들에게
                  newCardId를 공유할지 요청을 생성한다.
                  baseCardId가 없으면 no-op으로 200 OK 반환한다.
                  """,
            operationId = "SHARE-NEW-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "요청 생성/스킵 결과",
                    content = @Content(schema = @Schema(implementation = NewCardShareCreateResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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
     * 새 명함 공유 요청 수락/거절
     * */
    @Operation(
            summary = "새 명함 공유 요청 수락/거절",
            description = """
                새 명함 공유 요청을 수락하거나 거절한다.
                ACCEPT 시 관계를 생성하고 wallet_sync_state를 갱신한다.
                """,
            operationId = "SHARE-NEW-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    ) @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "결정 결과",
                    content = @Content(schema = @Schema(implementation = NewCardShareDecisionResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 값 검증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "요청 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "409", description = "중복/이미 처리됨",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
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
