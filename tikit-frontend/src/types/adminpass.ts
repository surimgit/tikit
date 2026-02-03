// [관리자] 임시 출입증 발급 (POST /api/v1/pass/admin/passes)
export interface PassAdminIssueRequest {
  targetUserId: number;   // 대상 사용자 User ID (필수)
  targetCardId: number;   // 대상 사용자 Card ID (필수)
  groupId?: number;       // 권한 그룹 ID (선택)
  deviceId?: number;      // 단일 게이트 ID (선택)
  startAt?: string;       // 시작 시간 (선택, ISO 8601 형식)
  endAt?: string;         // 만료 시간 (선택, ISO 8601 형식)
  reason?: string;        // 발급 사유
  note?: string;          // 관리자 메모
}

export interface PassAdminIssueResponse {
  passId: number;  // 발급된 passId
  status: string;  // 발급 상태 (예: "ACTIVE")
}

// [관리자] 출입 권한 회수 (POST /api/v1/pass/admin/passes/{passId}/revoke)
export interface PassAdminRevokeRequest {
  reason?: string; // 회수 사유
}

export interface PassAdminRevokeResponse {
  result: string;  // 결과 (예: "OK")
}
