package com.tikit.backend.domain.domain.card.dto.scan;


import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "CardScanResultResponse", description = "스캔 결과 조회 응답")
public record CardScanResultResponse(
        @Schema(description = "OCR 작업 ID", example = "job_01JH9A1ABC", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String jobId,

        @Schema(description = "처리 상태", example = "DONE", requiredMode = Schema.RequiredMode.REQUIRED)
        ScanStatus status,

        @Schema(description = "추출된 이름", example = "김동현")
        String name,

        @Schema(description = "추출된 이메일", example = "minsu@sample.com")
        String email,

        @Schema(description = "추출된 전화번호", example = "01012345678")
        String phoneNumber,

        @Schema(description = "추출된 소속", example = "UFC")
        String organization,

        @Schema(description = "추출된 직책", example = "Fighter")
        String position,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
