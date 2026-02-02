package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

@Schema(name = "PassAdminIssueRequest", description = "관리자 임시 출입증 발급 요청")
public record PassAdminIssueRequest(
        @Schema(description = "대상 사용자 User ID", example = "2001", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long targetUserId,

        @Schema(description = "대상 사용자 Card ID", example = "3001", requiredMode = Schema.RequiredMode.REQUIRED)
        @NotNull
        Long targetCardId,

        @Schema(description = "권한 그룹 ID(선택)", example = "3001")
        Long groupId,

        @Schema(description = "단일 게이트 ID(선택)", example = "5001")
        Long deviceId,

        @Schema(description = "시작 시간(미입력 시 기본값)", example = "2026-02-02T10:00:00")
        LocalDateTime startAt,

        @Schema(description = "만료 시간(미입력 시 기본값)", example = "2026-02-03T10:00:00")
        LocalDateTime endAt,

        @Schema(description = "발급 사유", example = "방문자 임시 출입")
        String reason,

        @Schema(description = "관리자 메모", example = "안내 데스크 확인 완료")
        String note
) {}