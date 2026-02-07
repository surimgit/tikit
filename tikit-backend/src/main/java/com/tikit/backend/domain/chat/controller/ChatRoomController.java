package com.tikit.backend.domain.chat.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.chat.dto.*;
import com.tikit.backend.domain.chat.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Chat", description = "채팅방 생성, 초대, 조회, 퇴장, 채팅 조회 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/chat")
@SecurityRequirement(name = "bearerAuth")
public class ChatRoomController {

    private final ChatService chatService;

    @Operation(summary = "채팅방 생성", description = "새로운 채팅방을 생성하고 방장이 입장한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(implementation = ChatRoomResponseDto.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패 (토큰 없음/만료)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자(방장) 정보를 찾을 수 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/room")
    public ApiResponse<ChatRoomResponseDto> createRoom(
            @Parameter(description = "채팅방 제목", example = "점심 드실 분 구함") @RequestParam String name,
            @Parameter(description = "내 카드 ID (방장)", example = "1") @RequestParam Long myCardId,
            @AuthenticationPrincipal Jwt jwt) {

        return ApiResponse.ok(chatService.createRoom(name, myCardId));
    }

    @Operation(summary = "유저 초대", description = "방에 참여 중인 내 카드로 다른 카드를 초대한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공 (data: '초대 성공')",
                    content = @Content(schema = @Schema(example = "{\"code\": \"200\", \"message\": \"OK\", \"data\": \"초대 성공\"}"))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "잘못된 요청 (이미 참여중인 유저 등)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음 (초대자는 해당 방 멤버여야 함)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "존재하지 않는 방 또는 유저",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/room/{roomId}/invite")
    public ApiResponse<String> inviteUser(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @RequestBody InviteRequestDto request) {

        chatService.inviteUser(roomId, request.getMyCardId(), request.getTargetCardIds());
        return ApiResponse.ok("초대 성공");
    }

    @Operation(summary = "방 나가기", description = "해당 방에서 퇴장한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(example = "{\"code\": \"200\", \"message\": \"OK\", \"data\": \"퇴장 성공\"}"))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "참여 중이지 않은 방이거나 존재하지 않는 방",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @PostMapping("/room/{roomId}/leave")
    public ApiResponse<String> leaveChatRoom(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "나갈 내 카드 ID", example = "1") @RequestParam Long myCardId) {

        chatService.leaveRoom(roomId, myCardId);
        return ApiResponse.ok("퇴장 성공");
    }

    @Operation(summary = "내 채팅방 목록 조회", description = "내가 참여한 채팅방 목록을 조회한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ChatRoomListDto.class)))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/rooms")
    public ApiResponse<List<ChatRoomListDto>> findMyRooms(
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId) {
        return ApiResponse.ok(chatService.findMyRooms(myCardId));
    }

    @Operation(
            summary = "채팅 내역 조회 (무한 스크롤)",
            description = "채팅방의 대화 내역을 최신순으로 끊어서 가져온다. (lastMessageId 없으면 최신 20개)",
            operationId = "CHAT-05",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ChatMessageResponseDto.class)))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/room/{roomId}/messages")
    public ApiResponse<List<ChatMessageResponseDto>> getChatHistory(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId,
            @Parameter(description = "마지막 메시지 ID (이거보다 오래된 거 조회, 없으면 최신순)", example = "100") @RequestParam(required = false) Long lastMessageId,
            @Parameter(description = "가져올 개수 (기본 20)", example = "20") @RequestParam(defaultValue = "20") int size) {

        return ApiResponse.ok(chatService.getChatHistory(roomId, myCardId, lastMessageId, size));
    }

    @Operation(summary = "초대 대상 목록 조회", description = "현재 방에 없는 내 지인 목록을 반환한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = InviteCandidateDto.class)))),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "내 카드를 찾을 수 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class)))
    })
    @GetMapping("/room/{roomId}/invite-candidates")
    public ApiResponse<List<InviteCandidateDto>> getInviteCandidates(
            @Parameter(description = "채팅방 ID") @PathVariable Long roomId,
            @Parameter(description = "내 카드 ID (나 자신 제외용)") @RequestParam Long myCardId) {

        return ApiResponse.ok(chatService.getInviteCandidates(roomId, myCardId));
    }

    @Operation(summary = "채팅방 이름 변경", description = "채팅방의 이름을 변경하고 시스템 메시지를 전송한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(schema = @Schema(example = "{\"code\": \"200\", \"message\": \"OK\", \"data\": \"이름 변경 성공\"}")))
    })
    @PatchMapping("/room/{roomId}")
    public ApiResponse<String> updateRoomName(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @RequestBody UpdateNameRequestDto request) {

        chatService.updateRoomName(roomId, request.getName());
        return ApiResponse.ok("이름 변경 성공");
    }

    @Operation(summary = "현재 참여자 조회", description = "채팅방에 현재 참여 중인 멤버 목록을 조회한다.")
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(array = @ArraySchema(schema = @Schema(implementation = ChatParticipantDto.class))))
    })
    @GetMapping("/room/{roomId}/participants")
    public ApiResponse<List<ChatParticipantDto>> getRoomParticipants(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId) {

        return ApiResponse.ok(chatService.getRoomParticipants(roomId));
    }

    @Getter
    @Setter
    @Schema(description = "채팅방 초대 요청 DTO")
    public static class InviteRequestDto {
        @Schema(description = "초대하는 사람(나)의 카드 ID", example = "1")
        private Long myCardId;

        @Schema(description = "초대받는 상대방의 카드 ID 목록", example = "[5 ,12, 33]")
        private List<Long> targetCardIds;
    }

    // 이름 변경용 DTO
    @Getter
    @Setter
    @Schema(description = "채팅방 이름 변경 요청 DTO")
    public static class UpdateNameRequestDto {
        @Schema(description = "변경할 채팅방 이름", example = "저녁 회식 팟")
        private String name;
    }
}