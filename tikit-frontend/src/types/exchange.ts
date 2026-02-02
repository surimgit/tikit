// ============================================
// 교환 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// 교환 기본 명함 설정 요청
export interface MyCardDefaultRequest {
	mainCardId: number; // int64
}


// 교환 기본 명함 설정 응답
// ApiResponse<MyCardDefaultResponse>의 data 필드
export interface MyCardDefaultResponse {
	mainCardId: number; // int64
	occurredAt: string;
}


// 교환 세션 생성 요청
export interface ExchangeSessionCreateRequest {
	partnerUserId: number; // int64
	myCardId: number; // int64
	partnerCardId: number; // int64
}


// 교환 세션 생성 응답 (즉시 확정)
// ApiResponse<ExchangeSessionCreateResponse>의 data 필드
export interface ExchangeSessionCreateResponse {
	status?: string;
	confirmedAt?: string;
}