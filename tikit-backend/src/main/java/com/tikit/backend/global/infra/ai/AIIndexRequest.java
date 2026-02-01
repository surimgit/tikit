package com.tikit.backend.global.infra.ai;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class AIIndexRequest {
    private Long user_id;
    private Long card_id;
    private Integer version;
    private String name;
    private String company;
    private String location_name;
    private String exchange_date;
    private String content; // 명함 내용 (직책 + 소개 등)
    private String weather;
    private String group_category;
    private String tags;
    private String memo;
}
