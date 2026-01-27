package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 공유 코드로 명함 받기 응답
 */
@Schema(name = "ShareRequestResponse", description = "공유 코드로 명함 받기 응답")
public record ShareRequestResponse(
        @Schema(description = "수신 요청 ID", example = "req_k8F3sL2pQ9xT1aB7cD0e",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String requestId,

        @Schema(description = "요청 상태", example = "PENDING",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String status
) {}
