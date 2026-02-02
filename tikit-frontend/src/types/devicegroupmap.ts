// ============================================
// 권한 그룹/기기 매핑 API 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// MAP-01 그룹-기기 매핑 추가 응답
export interface NfcDeviceGroupMapCreateResponse {
	groupId?: number; // int64
	deviceId?: number; // int64
	mapped?: boolean;
	mappedAt?: string; // date-time
}


// MAP-02 그룹-기기 매핑 삭제 응답
export interface NfcDeviceGroupMapDeleteResponse {
	groupId?: number; // int64
	deviceId?: number; // int64
	unmapped?: boolean;
	unmappedAt?: string; // date-time
}


// MAP-03 그룹별 기기 목록 조회 응답
export interface NfcDeviceSummary {
	deviceId?: number; // int64
	name?: string;
	deviceUid?: string;
	locationName?: string;
	status?: string;
}

export interface NfcDeviceGroupDeviceListResponse {
	groupId?: number; // int64
	devices?: NfcDeviceSummary[];
	total?: number; // int32
}


// MAP-04 기기별 그룹 목록 조회 응답
export interface NfcDeviceGroupSummary {
	groupId?: number; // int64
	name?: string;
}

export interface NfcDeviceDeviceGroupListResponse {
	deviceId?: number; // int64
	groups?: NfcDeviceGroupSummary[];
	total?: number; // int32
}
