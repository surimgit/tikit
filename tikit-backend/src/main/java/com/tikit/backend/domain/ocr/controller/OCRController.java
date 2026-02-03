package com.tikit.backend.domain.ocr.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.domain.ai.AIServiceClient;
import com.tikit.backend.domain.ai.OCRResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;

@Tag(name = "OCR", description = "명함 OCR 분석 API")
@RestController
@RequestMapping("/api/v1/ocr")
@RequiredArgsConstructor
public class OCRController {

    private final AIServiceClient aiServiceClient;

    @Operation(summary = "명함 이미지 분석", description = "이미지를 업로드하여 명함 정보를 추출합니다.")
    @PostMapping(value = "/analyze", consumes = "multipart/form-data")
    public ApiResponse<OCRResponse> analyzeCard(
            @AuthenticationPrincipal Jwt jwt,
            @RequestPart("file") MultipartFile file) {
        
        // 인증된 사용자만 사용할 수 있도록 JWT 파라미터는 받되 사용은 안함 (Gateway/Filter레벨 검증)
        OCRResponse response = aiServiceClient.analyzeCardImage(file);
        return ApiResponse.ok(response);
    }
}
