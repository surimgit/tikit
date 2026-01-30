package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 새 명함 공유 요청 결정 응답 DTO
 * */
@Schema(description = "새 명함 공유 요청 결정 결과")
public record NewCardShareDecisionResponse(
        @Schema(description = "요청 ID", example = "newreq_xxxxx")
        String requestId,

        @Schema(description = "처리 상태(ACCEPTED/REJECTED)", example = "ACCEPTED")
        String status,

        @Schema(description = "수락 시 갱신된 wallet update id", example = "12")
        Long walletUpdateId
) {
        public static NewCardShareDecisionResponse accepted(String requestId, long updateId) {
                return new NewCardShareDecisionResponse(requestId, "ACCEPTED", updateId);
        }

        public static NewCardShareDecisionResponse rejected(String requestId) {
                return new NewCardShareDecisionResponse(requestId, "REJECTED", null);
        }
}