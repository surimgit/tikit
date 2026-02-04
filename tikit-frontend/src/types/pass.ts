// [출입증] 태깅 검증 (POST /api/v1/pass/verify)
export interface PassVerifyRequest {
  deviceUid: string; // 장비 고유 UID (예: "DEVICE-UID-XYZ")
  nfcUuid: string;   // NFC 태그 UUID
}

export interface PassVerifyResponse {
  allowed: boolean; // 통과 여부
  reason: string;   // 사유 (예: "ALLOWED", "TOKEN_NOT_FOUND", "UNAUTHORIZED_DEVICE")
}