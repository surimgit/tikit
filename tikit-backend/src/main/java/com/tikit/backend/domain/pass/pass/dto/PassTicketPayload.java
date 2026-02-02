package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 티켓(임시 발급권) Redis 저장용 페이로드.
 */
@Schema(name = "PassTicketPayload", description = "출입 티켓 Redis 저장용 페이로드")
public record PassTicketPayload(
        @Schema(description = "발급자 사용자 ID", example = "10")
        Long issuerUserId,

        @Schema(description = "권한을 부여받는 카드 ID", example = "1001")
        Long cardId,

        @Schema(description = "권한 그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "시작 시간", example = "2026-01-31T12:00:00")
        LocalDateTime startAt,

        @Schema(description = "만료 시간", example = "2026-02-01T12:00:00")
        LocalDateTime endAt,

        @Schema(description = "마스터키 여부", example = "false")
        Boolean isMaster,

        @Schema(description = "티켓 만료 시각", example = "2026-01-31T12:30:00")
        LocalDateTime expiresAt
) {}