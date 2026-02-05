package com.tikit.backend.domain.notification.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import io.swagger.v3.oas.annotations.media.Schema;

import java.time.OffsetDateTime;

/**
 * 알림 모두 읽음 처리 요청 DTO
 * */
@Schema(name = "NotificationReadAllRequest", description = "알림 모두읽음 처리 요청")
public record NotificationReadAllRequest(
        @Schema(description = "이 시각(포함)까지 발생한 알림만 읽음 처리", example = "2026-01-15T18:00:00+09:00")
        @JsonFormat(pattern = "yyyy-MM-dd'T'HH:mm:ssXXX")
        OffsetDateTime upToOccurredAt
) {
}
