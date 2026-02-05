package com.tikit.backend.domain.ai;

import java.util.List;

public record OCRResponse(
    String status,
    List<OCRResult> results
) {
    public record OCRResult(
        String label,
        String text,
        double confidence
    ) {}
}
