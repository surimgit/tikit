package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 티켓 교환 응답 DTO.
 */
@Schema(name = "PassTicketExchangeResponse", description = "티켓 교환 응답")
public record PassTicketExchangeResponse(
        @Schema(description = "출입 토큰(nfcUuid)", example = "NFC-UUID-XYZ")
        String nfcUuid,

        @Schema(description = "시작 시간", example = "2026-01-31T12:00:00")
        LocalDateTime startAt,

        @Schema(description = "만료 시간", example = "2026-02-01T12:00:00")
        LocalDateTime endAt,

        @Schema(description = "권한 그룹 ID", example = "2001")
        Long groupId
) {}