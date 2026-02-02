package com.tikit.backend.domain.ai;

import java.util.List;

public record AISearchResponse(
    String code,
    String message,
    Data data
) {
    public record Data(List<Result> results) {}
    public record Result(Long card_id, Double score) {}
}
