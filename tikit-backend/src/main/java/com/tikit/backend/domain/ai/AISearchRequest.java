package com.tikit.backend.domain.ai;

import lombok.Builder;

@Builder
public record AISearchRequest(
    Long user_id,
    String query,
    int top_k
) {}
