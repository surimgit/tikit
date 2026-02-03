package com.tikit.backend.domain.exchange.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;

/**
 * EX-02G 그룹 교환 확정 요청 DTO
 */
@Schema(name = "ExchangeGroupConfirmRequest", description = "EX-02G 그룹 교환 확정 요청")
public record ExchangeGroupConfirmRequest(
        @Schema(description = "참여자가 입력하는 1회용 코드", example = "a9Zk2P")
        @NotBlank
        String code
) {}