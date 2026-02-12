package com.tikit.backend.domain.chat.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ChatReadDto {
    @Builder.Default
    private String type = "READ"; // 프론트에서 구분하기 쉽게 고정값 박아둠

    private Long roomId;
    private Long senderId;        // 누가 읽었는지
    private Long messageId; // 어디까지 읽었는지 (핵심)
}