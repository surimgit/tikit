// ============================================
// 채팅 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// 채팅방 생성 응답
// ApiResponse<ChatRoomResponseDto>의 data 필드
export interface ChatRoomResponseDto {
  roomId: number;
  name: string;
}


// 채팅방 초대 요청 DTO
export interface InviteRequestDto {
  myCardId?: number;  // int64
  targetCardIds?: number[];  // int64
}


// 채팅방 이름 변경 요청 DTO
export interface UpdateNameRequestDto {
  name?: string;
}


// 초대 대상 후보 DTO
export interface InviteCandidateDto {
  cardId?: number;  // int64
  nickname?: string;
  profileImage?: string;
  organization?: string;
  position?: string;
}
export type InviteCandidatesResponse = InviteCandidateDto[];


// 채팅 메세지 응답 DTO
export interface ChatMessageResponseDto {
  id?: number;  // int64
  roomId?: number;  // int64
  senderId?: number;  // int64
  message?: string;
  type?: ChatMessageType;
  createdAt?: string;
}


// 내 채팅방 목록 조회
export interface ChatRoomsRequestDto {
  myCardId: number;
}


// 채팅방 목록 응답 DTO
export interface ChatRoomListDto {
  roomId?: number; // int64
  name?: string;
  unreadCount?: number;  // int32
  lastMessage?: string;
  lastMessageTime?: string;  // date-time
}
export type ChatRoomsResponse = ChatRoomListDto[];


// 채팅 내역 조회 (무한 스크롤)
export type ChatMessageType = "TEXT" | "IMAGE" | "SYSTEM"; // 서버 스펙에 맞춰 추가/수정

// 나중에 호출부에서 기본값 처리할것
export interface ChatRoomMessagesParams {
  roomId: number;
  myCardId: number;
  lastMessageId?: number;   // 없으면 최신부터
  size?: number;            // 기본값 20 
}


export interface ChatRoomMessageItem {
  messageId: number;
  roomId: number;
  senderId: number; 
  message: string;
  type: ChatMessageType;
  createdAt: string;
}
export type ChatRoomMessagesSuccessResponse = ChatRoomMessageItem[];