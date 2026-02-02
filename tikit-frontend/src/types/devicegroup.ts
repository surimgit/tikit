// ============================================
// NFC 권한 그룹 API 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// GROUP-01 권한 그룹 생성 요청
export interface NfcDeviceGroupCreateRequest {
	name: string;
}


// GROUP-01 권한 그룹 생성 응답
export interface NfcDeviceGroupCreateResponse {
	groupId?: number; // int64
	name?: string;
	ownerUserId?: number; // int64
	createdAt?: string; // date-time
}
