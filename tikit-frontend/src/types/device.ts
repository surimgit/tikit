// ============================================
// NFC 장비 API 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

export type DeviceStatus = "ACTIVE" | "INACTIVE";

// DEVICE-01 장비 등록 요청
export interface NfcDeviceRegisterRequest {
	name: string;
	deviceUid: string;
	locationName?: string;
	locationAddr?: string;
	securityContact?: string;
	status?: DeviceStatus;
	note?: string;
}


// DEVICE-01 장비 등록 응답
export interface NfcDeviceRegisterResponse {
	deviceId?: number; // int64
	name?: string;
	deviceUid?: string;
	status?: string;
	authToken?: string;
	ownerUserId?: number; // int64
	locationName?: string;
	locationAddr?: string;
	securityContact?: string;
	note?: string;
	createdAt?: string; // date-time
}


// DEVICE-02 장비 인증 토큰 재발급 응답
export interface NfcDeviceTokenReissueResponse {
	deviceId?: number; // int64
	authToken?: string;
	reissuedAt?: string; // date-time
}

// DEVICE-04 내 장비 목록 조회 응답
export interface NfcDeviceListResponse {
	items: NfcDeviceRegisterResponse[];
	totalCount?: number;
}


// DEVICE-03 장비 요약 정보
export interface NfcDeviceSummary {
	deviceId: number; // int64
	name: string;
	deviceUid: string;
	status: DeviceStatus;
	ownerUserId: number; // int64
	createdAt: string; // date-time
}
