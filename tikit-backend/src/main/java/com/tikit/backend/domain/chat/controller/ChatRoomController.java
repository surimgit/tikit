package com.tikit.backend.domain.chat.controller;

import com.tikit.backend.common.api.ApiResponse;
import com.tikit.backend.common.api.ErrorResponse;
import com.tikit.backend.domain.chat.dto.ChatMessageResponseDto;
import com.tikit.backend.domain.chat.dto.ChatRoomListDto;
import com.tikit.backend.domain.chat.dto.ChatRoomResponseDto;
import com.tikit.backend.domain.chat.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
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

/**
 * 채팅방 API 컨트롤러
 *
 * <p>
 * 채팅방 생성/초대/조회/퇴장/내역조회 기능을 수행한다.
 * </p>
 * */
@Tag(name = "Chat", description = "채팅방 생성, 초대, 조회, 퇴장, 채팅 조회 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/chat")
public class ChatRoomController {

    private final ChatService chatService;

    @Operation(
            summary = "채팅방 생성",
            description = "새로운 채팅방을 생성하고 방장이 입장한다.",
            operationId = "CHAT-01",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(mediaType = "application/json",
                            examples = @ExampleObject(value = """
                                    {
                                        "code": "200",
                                        "message": "OK",
                                        "data": {
                                            "roomId": 1,
                                            "name": "점심 드실 분 구함"
                                        }
                                    }
                                    """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/room")
    public ApiResponse<ChatRoomResponseDto> createRoom(
            @Parameter(description = "채팅방 제목", example = "점심 드실 분 구함") @RequestParam String name,
            @Parameter(description = "내 카드 ID (방장)", example = "1") @RequestParam Long myCardId,
            @AuthenticationPrincipal Jwt jwt) {

        return ApiResponse.ok(chatService.createRoom(name, myCardId));
    }

    @Operation(
            summary = "유저 초대",
            description = "방에 참여 중인 내 카드로 다른 카드를 초대한다.",
            operationId = "CHAT-02",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(mediaType = "application/json",
                            examples = @ExampleObject(value = """
                                    {
                                        "code": "200",
                                        "message": "OK",
                                        "data": "초대 성공"
                                    }
                                    """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "400", description = "이미 참여 중",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "초대 권한 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "방 또는 사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/room/{roomId}/invite")
    public ApiResponse<String> inviteUser(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @RequestBody InviteRequestDto request) {

        chatService.inviteUser(roomId, request.getMyCardId(), request.getTargetCardId());
        return ApiResponse.ok("초대 성공");
    }

    @Operation(
            summary = "방 나가기",
            description = "해당 방에서 퇴장한다. (참여자 명단에서 삭제됨)",
            operationId = "CHAT-03",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(mediaType = "application/json",
                            examples = @ExampleObject(value = """
                                    {
                                        "code": "200",
                                        "message": "OK",
                                        "data": "퇴장 성공"
                                    }
                                    """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "참여 중이지 않은 방",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @PostMapping("/room/{roomId}/leave")
    public ApiResponse<String> leaveChatRoom(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "나갈 내 카드 ID", example = "1") @RequestParam Long myCardId) {

        chatService.leaveRoom(roomId, myCardId);
        return ApiResponse.ok("퇴장 성공");
    }

    @Operation(
            summary = "내 채팅방 목록 조회",
            description = "내가 참여한 채팅방 목록을 조회한다. (안 읽은 메시지 수 포함)",
            operationId = "CHAT-04",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(mediaType = "application/json",
                            examples = @ExampleObject(value = """
                                    {
                                        "code": "200",
                                        "message": "OK",
                                        "data": [
                                            {
                                                "roomId": 1,
                                                "name": "점심 팟",
                                                "unreadCount": 3,
                                                "lastMessage": "오늘 뭐 먹죠?",
                                                "lastMessageTime": "2026-01-28T12:30:00"
                                            },
                                            {
                                                "roomId": 2,
                                                "name": "스터디",
                                                "unreadCount": 0,
                                                "lastMessage": "고생하셨습니다",
                                                "lastMessageTime": "2026-01-27T18:00:00"
                                            }
                                        ]
                                    }
                                    """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "사용자 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/rooms")
    public ApiResponse<List<ChatRoomListDto>> findMyRooms(
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId) {
        return ApiResponse.ok(chatService.findMyRooms(myCardId));
    }

    @Operation(
            summary = "채팅 내역 조회",
            description = "해당 채팅방의 이전 대화 내용을 모두 불러온다.",
            operationId = "CHAT-05",
            security = {@SecurityRequirement(name = "bearerAuth")}
    )
    @ApiResponses({
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "200", description = "성공",
                    content = @Content(mediaType = "application/json",
                            examples = @ExampleObject(value = """
                                    {
                                        "code": "200",
                                        "message": "OK",
                                        "data": [
                                            {
                                                "id": 101,
                                                "roomId": 1,
                                                "senderId": 5,
                                                "message": "안녕하세요",
                                                "type": "TEXT",
                                                "createdAt": "2026-01-28 12:30:00"
                                            },
                                            {
                                                "id": 102,
                                                "roomId": 1,
                                                "senderId": 1,
                                                "message": "반갑습니다!",
                                                "type": "TEXT",
                                                "createdAt": "2026-01-28 12:30:05"
                                            }
                                        ]
                                    }
                                    """))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "401", description = "인증 실패",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "403", description = "권한 없음 (멤버 아님)",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            ),
            @io.swagger.v3.oas.annotations.responses.ApiResponse(
                    responseCode = "404", description = "방 없음",
                    content = @Content(schema = @Schema(implementation = ErrorResponse.class))
            )
    })
    @GetMapping("/room/{roomId}/messages")
    public ApiResponse<List<ChatMessageResponseDto>> getChatHistory(
            @Parameter(description = "채팅방 ID", example = "1") @PathVariable Long roomId,
            @Parameter(description = "내 카드 ID", example = "1") @RequestParam Long myCardId) {
        return ApiResponse.ok(chatService.getChatHistory(roomId, myCardId));
    }

    // DTO Class
    @Getter
    @Setter
    @Schema(description = "채팅방 초대 요청 DTO")
    public static class InviteRequestDto {
        @Schema(description = "초대하는 사람(나)의 카드 ID", example = "1")
        private Long myCardId;

        @Schema(description = "초대받는 상대방의 카드 ID", example = "5")
        private Long targetCardId;
    }
}