// ============================================
// 교환 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

import type { MyCardSummary } from './mycard';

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
	placeName?: string;
	lat?: number;
	lng?: number;
	placeAddr?: string;
	weather?: string;
	temp?: number;
}


// 교환 세션 생성 응답 (즉시 확정)
// ApiResponse<ExchangeSessionCreateResponse>의 data 필드
export interface ExchangeSessionCreateResponse {
	status?: string;
	confirmedAt?: string;
}


// 오픈 그룹 교환 세션 생성 요청 (EX-02)
export interface ExchangeGroupSessionCreateRequest {
	hostCardId: number; // int64
	durationMinutes?: number; // int32, 1~30
	placeName?: string;
	lat?: number;
	lng?: number;
	placeAddr?: string;
}


// 오픈 그룹 교환 세션 생성 응답
// ApiResponse<ExchangeGroupSessionCreateResponse>의 data 필드
export interface ExchangeGroupSessionCreateResponse {
	sessionId?: string;
	expiresAt?: string;
	code?: string;
}


// 오픈 그룹 교환 확정 요청 (EX-03)
export interface ExchangeGroupConfirmRequest {
	code: string; // minLength: 1
}


// 오픈 그룹 교환 확정 응답
// ApiResponse<ExchangeGroupConfirmResponse>의 data 필드
export interface ExchangeGroupConfirmResponse extends MyCardSummary {
	sessionId?: string;
	status?: string;
	confirmedAt?: string;
	hostCardId?: number; // int64
	userId?: number; // int64
}