package com.tikit.backend.domain.wallet.controller;

import com.tikit.backend.common.api.ApiException;
import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorCode;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.wallet.dto.*;
import com.tikit.backend.domain.wallet.service.AISearchService;
import com.tikit.backend.domain.wallet.service.WalletService;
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
 * 명함첩 API 컨트롤러.
 *
 * <p>명함첩 원장은 relations 테이블이며, 동기화 기준은 owner 기준 lastUpdateId이다.</p>
 */
@Tag(name = "Wallet", description = "명함첩 API")
@RestController
@RequestMapping("/api/v1/wallet")
@RequiredArgsConstructor
public class WalletController {
    private final WalletService walletService;
    private final AISearchService aiSearchService;

    @Operation(
            summary = "최초 전체 동기화",
            description = "클라이언트 상태를 초기화하고 전체 명함첩을 내려준다.",
            operationId = "WALL-01",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletSyncResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/sync/full")
    public ApiResponse<WalletSyncResponse> fullSync(
            @AuthenticationPrincipal Jwt jwt
    ){
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.fullSync(ownerId));
    }

    @Operation(
            summary = "AI 명함 검색",
            description = "자연어 쿼리로 명함첩을 검색한다. (AI 기반)",
            operationId = "WALL-SEARCH-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @GetMapping("/search")
    public ApiResponse<java.util.List<WalletCardSummary>> search(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam String query
    ) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(aiSearchService.searchMyCards(ownerId, query));
    }


    @Operation(
            summary = "명함첩 업데이트 체크",
            description = "lastUpdateId를 비교해 변경 여부를 판단한다.",
            operationId = "WALL-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletSyncResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "대상 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "요청 오류",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/sync")
    public ApiResponse<WalletSyncResponse> sync(
            @AuthenticationPrincipal Jwt jwt,
            @RequestParam Long lastUpdateId) {
        long ownerId = parseUserId(jwt);

        return ApiResponse.ok(walletService.sync(ownerId, lastUpdateId));
    }

    @Operation(
            summary = "명함첩 목록 조회",
            description = "명함첩 목록을 조회한다.",
            operationId = "WALL-03",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletCardListResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/cards")
    public ApiResponse<WalletCardListResponse> listWalletCards(
            @AuthenticationPrincipal Jwt jwt
    ) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.listWalletCards(ownerId));
    }

    @Operation(
            summary = "명함첩 상세 조회",
            description = "cardId 기준으로 명함 상세 정보를 조회한다.",
            operationId = "WALL-04",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletCardDetailResponse.class))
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
    @GetMapping("/cards/{cardId}")
    public ApiResponse<WalletCardDetailResponse> getWalletCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.getWalletCard(ownerId, cardId));
    }

    @Operation(
            summary = "방명록 작성 - 미구현 예정",
            description = "명함첩 카드에 방명록을 작성한다.",
            operationId = "WALL-05",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletGuestbookResponse.class))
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
    public ApiResponse<WalletGuestbookResponse> writeGuestbook(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId,
            @Valid @RequestBody WalletGuestbookRequest req
    ) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.writeGuestbook(ownerId, cardId, req));
    }

    @Operation(
            summary = "명함 삭제",
            description = "cardId로 내 지갑에 있는 명함을 삭제한다.",
            operationId = "WALL-06",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletDeleteResponse.class))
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
    @DeleteMapping("/cards/{cardId}")
    public ApiResponse<WalletDeleteResponse> deleteWalletCard(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId) {
        long ownerId = parseUserId(jwt);

        return ApiResponse.ok(walletService.deleteWalletCard(ownerId, cardId));
    }

    @Operation(
            summary = "휴지통 리스트 가져오기",
            description = "휴지통에 들어가있는 카드목록을 가져온다.",
            operationId = "WALL-07",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletTrashListResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/trash")
    public ApiResponse<WalletTrashListResponse> listTrash(
            @AuthenticationPrincipal Jwt jwt
    ) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.listTrash(ownerId));
    }

    @Operation(
            summary = "휴지통 영구 삭제",
            description = "휴지통에서 명함을 영구 삭제한다.",
            operationId = "WALL-08",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletDeleteResponse.class))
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
    @DeleteMapping("/trash/{cardId}")
    public ApiResponse<WalletDeleteResponse> deleteTrash(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.deleteTrash(ownerId, cardId));
    }

    @Operation(
            summary = "만난 장소 조회",
            description = "명함 교환 시 저장된 장소명/주소/카카오 장소 ID/좌표를 조회한다.",
            operationId = "WALL-09",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = WalletMetLocationResponse.class))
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
    @GetMapping("/cards/{cardId}/met-location")
    public ApiResponse<WalletMetLocationResponse> getMetLocation(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long cardId) {
        long ownerId = parseUserId(jwt);
        return ApiResponse.ok(walletService.getMetLocation(ownerId, cardId));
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