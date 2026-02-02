import { apiFetch } from "@/utils/http";
import type { SimpleResultResponse } from "@/types/api";
import type {
	ChatMessageResponseDto,
	ChatRoomResponseDto,
	ChatRoomMessagesSuccessResponse,
	ChatRoomsResponse,
	InviteRequestDto,
	UpdateNameRequestDto,
	InviteCandidatesResponse,
} from "@/types/chat";


// 채팅방 목록 조회
export const getChatRooms = (accessToken: string) =>
	apiFetch<ChatRoomsResponse>("/api/v1/chat/rooms", {
		method: "GET",
		accessToken,
	});


// 채팅 내역 조회
export const getChatMessages = (accessToken: string, roomId: number) =>
	apiFetch<ChatRoomMessagesSuccessResponse>(`/api/v1/chat/room/${roomId}/messages`, {
		method: "GET",
		accessToken,
	});


// 메시지 전송
export const sendChatMessage = (accessToken: string, roomId: number, message: string) =>
	apiFetch<ChatMessageResponseDto>("/api/v1/chat/message", {
		method: "POST",
		accessToken,
		body: JSON.stringify({ roomId, message }),
	});


// 채팅방 생성
export const createChatRoom = (accessToken: string, data: InviteRequestDto) =>
	apiFetch<ChatRoomResponseDto>("/api/v1/chat/room", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 유저 초대
export const inviteToChatRoom = (accessToken: string, roomId: number, data: InviteRequestDto) =>
	apiFetch<ChatRoomResponseDto>(`/api/v1/chat/room/${roomId}/invite`, {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 방 나가기
export const leaveChatRoom = (accessToken: string, roomId: number) =>
	apiFetch<SimpleResultResponse>(`/api/v1/chat/room/${roomId}/leave`, {
		method: "POST",
		accessToken,
	});


// 채팅방 이름 변경
export const updateChatRoomName = (accessToken: string, roomId: number, data: UpdateNameRequestDto) =>
	apiFetch<ChatRoomResponseDto>(`/api/v1/chat/room/${roomId}`, {
		method: "PATCH",
		accessToken,
		body: JSON.stringify(data),
	});


// 초대 대상 목록 조회
export const getInviteCandidates = (accessToken: string, roomId: number) =>
	apiFetch<InviteCandidatesResponse>(`/api/v1/chat/room/${roomId}/invite-candidates`, {
		method: "GET",
		accessToken,
	});
