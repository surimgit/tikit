package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 출입 티켓 발급 응답 DTO.
 */
@Schema(name = "PassTicketIssueResponse", description = "출입 티켓 발급 응답")
public record PassTicketIssueResponse(
        @Schema(description = "티켓 ID", example = "a3f1b8c2d9e44c8aa1e2f9c3b4d5e6f7")
        String ticketId,

        @Schema(description = "티켓 만료 시각", example = "2026-01-31T12:30:00")
        LocalDateTime expiresAt
) {}
