package com.tikit.backend.domain.wallet.dto;

import java.util.List;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WalletExchangeHistoryResponse", description = "명함 교환(소유) 내역 응답")
public record WalletExchangeHistoryResponse(
    @Schema(description = "교환 내역 목록")
    List<ExchangeHistoryItem> history
) {
    @Schema(name = "ExchangeHistoryItem", description = "교환 내역 항목")
    public record ExchangeHistoryItem(
        @Schema(description = "관계 ID")
        Long relationId,
        @Schema(description = "상대방 이름 (명함 소유자)")
        String name,
        @Schema(description = "상대방 직책")
        String position,
        @Schema(description = "상대방 소속")
        String company,
        @Schema(description = "상대방 프로필 이미지")
        String profileImageUrl,
        @Schema(description = "교환(만난) 시각")
        String date,
        @Schema(description = "만난 장소")
        String location
    ) {}
}
