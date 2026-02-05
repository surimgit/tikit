// ============================================
// 보안 알림 API 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// 보안 알림 아이템
export interface SecurityAlertItem {
	alertId?: number; // int64
	title?: string;
	message?: string;
	ownerUserId?: number; // int64
	deviceId?: number; // int64
	deviceName?: string;
	locationName?: string;
	groupId?: number; // int64
	cardId?: number; // int64
	passOwnerUserId?: number; // int64
	revokedCount?: number; // int64
	severity?: string;
	createdAt?: string; // date-time
}


// SEC-ALERT-01 보안 알림 목록 조회 응답
export interface SecurityAlertListResponse {
	items?: SecurityAlertItem[];
	page?: number; // int32
	size?: number; // int32
	totalElements?: number; // int64
	totalPages?: number; // int32
}


// SEC-ALERT-02 보안 알림 상세 조회 응답
export interface SecurityAlertDetailResponse {
	alertId?: number; // int64
	title?: string;
	message?: string;
	ownerUserId?: number; // int64
	deviceId?: number; // int64
	deviceUid?: string;
	deviceName?: string;
	locationName?: string;
	groupId?: number; // int64
	cardId?: number; // int64
	passOwnerUserId?: number; // int64
	nfcUuid?: string;
	revokedCount?: number; // int64
	severity?: string;
	relatedUrl?: string;
	createdAt?: string; // date-time
}
