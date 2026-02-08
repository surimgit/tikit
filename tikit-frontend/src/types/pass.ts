// [출입증] 태깅 검증 (POST /api/v1/pass/verify)
// export interface PassVerifyRequest {
//   deviceUid: string; // 장비 고유 UID (예: "DEVICE-UID-XYZ")
//   nfcUuid: string;   // NFC 태그 UUID
// }

// export interface PassVerifyResponse {
//   allowed: boolean; // 통과 여부
//   reason: string;   // 사유 (예: "ALLOWED", "TOKEN_NOT_FOUND", "UNAUTHORIZED_DEVICE")
// }


// [출입증] 출입증 상세 조회 응답 (GET /api/v1/pass/{passId})
export interface PassDetailResponse {
  passId?: number;         // 출입증 ID
  nfcUuid?: string;        // NFC 태그 UUID
  status?: string;         // 출입증 상태 (예: "ACTIVE", "REVOKED", "EXPIRED")
  startAt?: string;      // 출입증 시작 시간 (ISO 8601 형식)
  endAt?: string;        // 출입증 만료 시간 (ISO 8601 형식)
  groupId?: number;       // 권한 그룹 ID
  cardId?: number;        // 카드 ID
  issuerUserId?: number;  // 발급자 User ID
}


// 임시 출입증 목록 조회
export interface PassListResponse {
  items: PassDetailResponse[];
  totalCount: number;
}
