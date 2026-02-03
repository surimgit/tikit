package com.tikit.backend.domain.chat.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@Builder
@Schema(description = "초대 가능한 후보 정보 DTO")
public class InviteCandidateDto {

    @Schema(description = "카드 ID", example = "18")
    private Long cardId;

    @Schema(description = "닉네임", example = "개발왕김싸피")
    private String nickname;    // 닉네임

    @Schema(description = "프로필 이미지 URL", example = "https://tikit.com/image.jpg")
    private String profileImage;// 프사

    @Schema(description = "소속(조직)", example = "SSAFY")
    private String organization;     // 조직

    @Schema(description = "직책", example = "교육생")
    private String position;    // 직책 (Position)
}