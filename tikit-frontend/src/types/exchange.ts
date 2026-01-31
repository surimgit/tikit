// 교환 기본 명함 설정 요청
export interface MyCardDefaultRequest {
	mainCardId: number; // int64
}


// 교환 기본 명함 설정 응답
export interface MyCardDefaultResponse {
	mainCardId: number; // int64
	occurredAt: string;
}


// EX-01 교환 세션 생성 요청
export interface ExchangeSessionCreateRequest {
	partnerUserId: number; // int64
	myCardId: number; // int64
	partnerCardId: number; // int64
}


// EX-01 교환 요청 즉시 확정 응답
export interface ExchangeSessionCreateResponse {
	status?: string;
	confirmedAt?: string;
}