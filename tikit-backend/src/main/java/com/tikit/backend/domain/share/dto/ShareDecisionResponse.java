package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "ShareDecisionResponse", description = "신규 명함 수신 수락/거절 응답")
public record ShareDecisionResponse(
        @Schema(description = "수신 요청 ID", example = "req_k8F3sL2pQ9xT1aB7cD0e",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String requestId,

        @Schema(description = "요청 상태", example = "ACCEPTED",
                requiredMode = Schema.RequiredMode.REQUIRED)
        String status,

        @Schema(description = "내 명함첩 업데이트 ID", example = "42")
        Long walletUpdateId
) {
        public static ShareDecisionResponse rejected(String requestId) {
                return new ShareDecisionResponse(requestId, "REJECTED", null);
        }

        public static ShareDecisionResponse accepted(String requestId, long walletUpdateId) {
                return new ShareDecisionResponse(requestId, "ACCEPTED", walletUpdateId);
        }
}