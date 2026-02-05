package com.tikit.backend.domain.card.dto;

import com.tikit.backend.domain.card.entity.CardHistory;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;

import java.time.LocalDateTime;

@Builder
@Schema(description = "명함 수정 내역 응답")
public record CardHistoryResponse(
        @Schema(description = "히스토리 ID", example = "1")
        Long historyId,

        @Schema(description = "변경된 항목(필드명)", example = "nickname")
        String fieldName,

        @Schema(description = "변경 전 값", example = "홍길동")
        String oldValue,

        @Schema(description = "변경 후 값", example = "홍길동(팀장)")
        String newValue,

        @Schema(description = "변경 일시", example = "2024-02-14T12:00:00")
        LocalDateTime createdAt
) {
    public static CardHistoryResponse from(CardHistory entity) {
        return CardHistoryResponse.builder()
                .historyId(entity.getId())
                .fieldName(entity.getFieldName())
                .oldValue(entity.getOldValue())
                .newValue(entity.getNewValue())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}