package com.tikit.backend.domain.pass.pass.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import java.util.List;

@Schema(name = "PassListResponse", description = "임시 출입증 목록 응답")
public record PassListResponse(
        @Schema(description = "목록")
        List<PassListItemResponse> items,

        @Schema(description = "총 개수", example = "2")
        int totalCount
) {}