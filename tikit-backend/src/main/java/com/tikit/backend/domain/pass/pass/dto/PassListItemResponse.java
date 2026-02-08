package com.tikit.backend.domain.pass.pass.dto;

import com.tikit.backend.domain.pass.pass.entity.AccessPassStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import java.time.LocalDateTime;

@Schema(name = "PassListItemResponse", description = "임시 출입증 목록 아이템")
public record PassListItemResponse(
        @Schema(description = "출입증 ID", example = "7001")
        Long passId,

        @Schema(description = "NFC UUID", example = "NFC-UUID-XYZ")
        String nfcUuid,

        @Schema(description = "출입증 상태", example = "ACTIVE")
        AccessPassStatus status,

        @Schema(description = "시작 시간", example = "2026-02-04T10:00:00")
        LocalDateTime startAt,

        @Schema(description = "만료 시간", example = "2026-02-04T22:00:00")
        LocalDateTime endAt,

        @Schema(description = "권한 그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "카드 ID", example = "1001")
        Long cardId,

        @Schema(description = "발급자 사용자 ID", example = "10")
        Long issuerUserId
) {}