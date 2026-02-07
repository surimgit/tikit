package com.tikit.backend.domain.chat.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class ChatParticipantDto {
    private Long cardId;
    private String nickname;
    private String profileImage;
    private String position;
    private String organization;
}