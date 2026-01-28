package com.tikit.backend.domain.chat.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.domain.chat.dto.ChatRoomListDto;
import com.tikit.backend.domain.chat.dto.ChatRoomResponseDto;
import com.tikit.backend.domain.chat.entity.ChatMessage;
import com.tikit.backend.domain.chat.entity.ChatRoom;
import com.tikit.backend.domain.chat.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.oauth2.jwt.Jwt;

import java.util.List;

@Tag(name = "Chat API", description = "채팅방 관련 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/chat")
@SecurityRequirement(name = "bearerAuth")
public class ChatRoomController {

    private final ChatService chatService;

    @Operation(summary = "채팅방 생성", description = "새로운 채팅방을 생성합니다.")
    @PostMapping("/room")
    public ApiResponse<ChatRoomResponseDto> createRoom(
            @Parameter(description = "채팅방 제목", example = "ㅎㅇㅋㅋ") @RequestParam String name,
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId,
            @AuthenticationPrincipal Jwt jwt) {

        return ApiResponse.ok(chatService.createRoom(name, myCardId));
    }

    // 2. [초대하기] 내 카드로 상대방 카드 초대
    @Operation(summary = "유저 초대", description = "방에 참여 중인 내 카드로 다른 카드를 초대합니다.")
    @PostMapping("/room/{roomId}/invite")
    public ApiResponse<String> inviteUser(@Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
                                          @RequestBody InviteRequestDto request){

        chatService.inviteUser(roomId, request.getMyCardId(), request.getTargetCardId());
        return ApiResponse.ok("초대 성공");
    }

    // 3. [나가기] 내 카드 ID로 방 나가기
    @Operation(summary = "방 나가기", description = "해당 방에서 퇴장합니다.")
    @PostMapping("/room/{roomId}/leave")
    public ApiResponse<String> leaveChatRoom(@Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "나갈 내 카드 ID", example = "1") @RequestParam Long myCardId) {

        chatService.leaveRoom(roomId, myCardId);
        return ApiResponse.ok("퇴장 성공");
    }

    @Operation(summary = "내 채팅방 목록 조회", description = "내가 참여한 채팅방 목록을 조회합니다.")
    @GetMapping("/rooms")
    public ApiResponse<List<ChatRoomListDto>> findMyRooms(
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId) {
        return ApiResponse.ok(chatService.findMyRooms(myCardId));
    }

    @Operation(summary = "채팅 내역 조회", description = "해당 채팅방의 이전 대화 내용을 모두 불러옵니다.")
    @GetMapping("/room/{roomId}/messages")
    public ApiResponse<List<ChatMessage>> getChatHistory(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId) {
        return ApiResponse.ok(chatService.getChatHistory(roomId, myCardId));
    }

    // 초대용 DTO
    @Getter
    @Setter
    public static class InviteRequestDto {
        @Schema(description = "초대하는 사람(나)의 카드 ID", example = "1")
        private Long myCardId;     // 초대하는 사람 (나)

        @Schema(description = "초대받는 상대방의 카드 ID", example = "5")
        private Long targetCardId; // 초대받는 사람 (상대)
    }
}