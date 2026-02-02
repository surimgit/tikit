package com.tikit.backend.domain.ai;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AISearchRequest {
    private Long user_id;
    private String query;
    @Builder.Default
    private Integer top_k = 10;
}
