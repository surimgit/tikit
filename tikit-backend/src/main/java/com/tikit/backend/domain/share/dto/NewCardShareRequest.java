package com.tikit.backend.domain.share.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

/**
 * 새 명함 공유 요청 생성 DTO
 *
 * <p>baseCardId 기준으로 연결된 사용자에게 newCardId 공유 요청을 만든다.</p>
 * */
@Schema(description = "새 명함 공유 요청 생성 DTO")
public record NewCardShareRequest(
        @Schema(description = "기존 카드 ID",example = "1001")
        Long baseCardId,

        @Schema(description = "신규 생성 카드 ID",example = "1002")
        @NotNull
        Long newCardID
) {
}
