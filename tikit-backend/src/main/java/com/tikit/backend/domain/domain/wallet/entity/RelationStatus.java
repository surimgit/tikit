package com.tikit.backend.domain.domain.wallet.entity;

import io.swagger.v3.oas.annotations.media.Schema;

/**
 * 명함첩 관계 상태
 * <br>
 * {@code LINKED},{@code WAITING},{@code TRASH}
 * <br>
 * 연결됨, 대기중, 휴지통
 * */
@Schema(name = "RelationStatus", description = "명함첩 관계 상태")
public enum RelationStatus {
    @Schema(description = "연결됨")
    LINKED,
    @Schema(description = "대기중")
    WAITING,
    @Schema(description = "휴지통")
    TRASH
}
