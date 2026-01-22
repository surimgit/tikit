package com.tikit.backend.domain.domain.card.dto.scan;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ScanStatus", description = "스캔 처리 상태")
public enum ScanStatus {
    @Schema(description = "대기")
    PENDING,
    @Schema(description = "처리중")
    PROCESSING,
    @Schema(description = "완료")
    DONE,
    @Schema(description = "실패")
    FAILED
}