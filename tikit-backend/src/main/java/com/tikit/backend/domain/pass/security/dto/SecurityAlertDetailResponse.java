package com.tikit.backend.domain.pass.security.dto;

import io.swagger.v3.oas.annotations.media.Schema;

import java.time.LocalDateTime;

/**
 * 보안 알림 상세 응답 DTO.
 */
@Schema(name = "SecurityAlertDetailResponse", description = "보안 알림 상세 응답")
public record SecurityAlertDetailResponse(
        @Schema(description = "보안 알림 ID", example = "9001")
        Long alertId,

        @Schema(description = "알림 제목", example = "보안 알림")
        String title,

        @Schema(description = "알림 메시지", example = "허가되지 않은 기기 태깅 감지. 카드ID=5001, 기기=기숙사 정문, 위치=본관 1층, 폐기된그룹토큰=12")
                String message,

        @Schema(description = "기기 소유자 ID", example = "1001")
        Long ownerUserId,

        @Schema(description = "기기 ID", example = "3001")
        Long deviceId,

        @Schema(description = "기기 고유 식별값(deviceUid)", example = "DEVICE-UID-123")
        String deviceUid,

        @Schema(description = "기기 이름", example = "기숙사 정문")
        String deviceName,

        @Schema(description = "기기 위치명", example = "본관 1층")
        String locationName,

        @Schema(description = "권한 그룹 ID", example = "2001")
        Long groupId,

        @Schema(description = "태깅된 명함 ID(없으면 null)", example = "5001")
        Long cardId,

        @Schema(description = "출입증 소유자 ID(없으면 null)", example = "1101")
        Long passOwnerUserId,

        @Schema(description = "태깅된 출입 토큰 원문(nfcUuid)", example = "NFC-UUID-XYZ")
        String nfcUuid,

        @Schema(description = "폐기된 그룹 토큰 수", example = "12")
        Long revokedCount,

        @Schema(description = "보안 알림 심각도", example = "HIGH")
        String severity,

        @Schema(description = "관련 URL", example = "/api/v1/security/alerts/9001")
        String relatedUrl,

        @Schema(description = "발생 시각", example = "2026-02-01T09:10:00")
        LocalDateTime createdAt
) {}