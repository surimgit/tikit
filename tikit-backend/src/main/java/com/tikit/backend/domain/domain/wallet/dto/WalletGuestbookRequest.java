package com.tikit.backend.domain.domain.wallet.dto;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 후순위로 밀려나서 개발 안될 예정
 * */
@Schema(name = "WalletGuestbookRequest", description = "방명록 작성 요청")
public record WalletGuestbookRequest(
        @Schema(description = "내용", example = "마 뜨겁나", requiredMode = Schema.RequiredMode.REQUIRED)
        String content
) {}