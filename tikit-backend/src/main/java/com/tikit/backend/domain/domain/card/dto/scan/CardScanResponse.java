package com.tikit.backend.domain.domain.card.dto.scan;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "CardScanResponse", description = "명함 스캔 요청 응답")
public record CardScanResponse(
        @Schema(description = "OCR 작업 ID", example = "job_01JH9A1ABC", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String jobId,

        @Schema(description = "처리 상태", example = "DONE", requiredMode = Schema.RequiredMode.REQUIRED)
        ScanStatus status,

        @Schema(description = "추출된 이름", example = "김민수")
        String name,

        @Schema(description = "추출된 이메일", example = "minsu@sample.com")
        String email,

        @Schema(description = "추출된 개인 연락처", example = "01012345678")
        String personPhone,

        @Schema(description = "추출된 회사 연락처", example = "051-123-4567")
        String companyPhone,

        @Schema(description = "추출된 FAX 번호", example = "051-999-8888")
        String faxNum,

        @Schema(description = "추출된 소속", example = "UFC")
        String organization,

        @Schema(description = "추출된 직책", example = "Fighter")
        String position,

        @Schema(description = "추출된 주소", example = "부산 해운대구 센텀로 123")
        String address,

        @Schema(description = "추출된 웹 주소", example = "https://ufc.example.com")
        String webUrl,

        @Schema(description = "응답 발생 시각(UTC)", example = "2026-01-17T10:12:11Z", requiredMode =
                Schema.RequiredMode.REQUIRED)
        String occurredAt
) {}
