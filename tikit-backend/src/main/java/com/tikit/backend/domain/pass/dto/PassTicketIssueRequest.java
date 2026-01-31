package com.tikit.backend.domain.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

/**
 * 출입 티켓 발급 요청 DTO
 * */
@Schema(name = "PassTicketIssueRequest", description = "출입 티켓 발급 요청")
public record PassTicketIssueRequest(
        @Schema(description = "권한을 부여받는 카드 ID", example = "1001", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        Long cardId,

        @Schema(description = "권한 그룹 ID", example = "2001", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long groupId,

        @Schema(description = "시작 시간", example = "2026-01-31T12:00:00", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        LocalDateTime startAt,

        @Schema(description = "만료 시간", example = "2026-02-01T12:00:00", requiredMode =
                Schema.RequiredMode.REQUIRED)
        @NotNull
        LocalDateTime endAt,

        @Schema(description = "마스터키 여부", example = "false")
        Boolean isMaster
) {}