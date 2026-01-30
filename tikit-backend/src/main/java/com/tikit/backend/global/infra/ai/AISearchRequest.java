package com.tikit.backend.global.infra.ai;

import lombok.Builder;

@Builder
public record AISearchRequest(
    Long user_id,
    String query,
    int top_k
) {}
