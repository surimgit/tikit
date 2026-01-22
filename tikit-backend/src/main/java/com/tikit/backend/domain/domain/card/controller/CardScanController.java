package com.tikit.backend.domain.domain.card.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.card.dto.scan.CardScanRequest;
import com.tikit.backend.domain.card.dto.scan.CardScanResponse;
import com.tikit.backend.domain.card.dto.scan.CardScanResultResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

/**
 * 명함 스캔 API 컨트롤러.
 */
@Tag(name = "CardScan", description = "명함 스캔 API")
@RestController
@RequestMapping("/api/v1/cards/scan")
public class CardScanController {
    @Operation(
            summary = "명함 스캔 요청",
            description = "명함 이미지를 업로드하면 OCR 작업(job)을 생성한다.",
            operationId = "SCAN-01",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = CardScanResponse.class))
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
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<CardScanResponse> requestScan(@Valid @ModelAttribute CardScanRequest request) {
        // TODO: 서비스 연동
        return ApiResponse.ok(null);
    }

    @Operation(
            summary = "스캔 결과 조회",
            description = "OCR jobId로 현재 처리 상태 및 결과를 조회한다.",
            operationId = "SCAN-02",
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = CardScanResultResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "jobId 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/{jobId}")
    public ApiResponse<CardScanResultResponse> getScanResult(@PathVariable String jobId) {
        // TODO: 서비스 연동
        return ApiResponse.ok(null);
    }
}
