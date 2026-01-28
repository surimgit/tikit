package com.tikit.backend.domain.chat.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@Schema(description = "채팅방 생성 응답 DTO")
public class ChatRoomResponseDto {

    @Schema(description = "생성된 방 번호", example = "1")
    private Long roomId;

    @Schema(description = "방 이름", example = "ㅎㅇㅋㅋ")
    private String name;
}