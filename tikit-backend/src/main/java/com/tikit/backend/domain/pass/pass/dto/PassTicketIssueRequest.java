package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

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

        @Schema(description = "마스터키 여부", example = "false")
        Boolean isMaster
) {}