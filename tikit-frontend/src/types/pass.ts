// [출입증] 태깅 검증 (POST /api/v1/pass/verify)
export interface PassVerifyRequest {
  deviceId: string; // 장비 ID (예: "GATE-01")
  nfcUuid: string;  // NFC 태그 UUID
}

export interface PassVerifyResponse {
  allowed: boolean; // 통과 여부
  reason: string;   // 사유 (예: "ALLOWED", "INVALID_TOKEN")
}

// [출입증] 티켓 발급 (POST /api/v1/pass/tickets)
export interface PassTicketRequest {
  cardId: number;    // 카드 ID
  groupId: number;   // 그룹 ID
  isMaster: boolean; // 마스터 권한 여부
}

export interface PassTicketResponse {
  ticketId: string;  // 티켓 UUID
  expiresAt: string; // 만료 시간
}

// [출입증] 티켓 교환 (POST /api/v1/pass/tickets/exchange)
export interface PassTicketExchangeRequest {
  ticketId: string; // 교환할 티켓 ID
}

export interface PassTicketExchangeResponse {
  nfcUuid: string;  // 발급된 NFC UUID
  startAt: string;  // 시작 시간
  endAt: string;    // 종료 시간
  groupId: number;  // 그룹 ID
}