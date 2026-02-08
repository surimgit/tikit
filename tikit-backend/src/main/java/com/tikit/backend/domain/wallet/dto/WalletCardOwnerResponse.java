package com.tikit.backend.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(name = "WalletCardOwnerResponse", description = "Wallet card owner lookup response")
public record WalletCardOwnerResponse(
        @Schema(description = "Target card id", example = "2001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long cardId,

        @Schema(description = "Owner user id", example = "1001", requiredMode = Schema.RequiredMode.REQUIRED)
        Long userId
) {
}