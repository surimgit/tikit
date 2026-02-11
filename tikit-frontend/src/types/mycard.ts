// ============================================
// 내 명함 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

import type { CardDesignType } from '@/utils/cardDesign';

// 내 명함 요약
export interface MyCardSummary {
	cardId: number; // int64
	cardType?: CardDesignType;
	designTemplate?: number; // Backend integer mapping
	nickname?: string;
	cardEmail?: string;
	personPhone?: string;
	companyPhone?: string;
	faxNum?: string;
	position?: string;
	organization?: string;
	profileImageUrl?: string;
	isMainCard?: boolean;
	isPublic?: boolean;
	tags?: string;
	address?: string;
}


// 내 명함 상세 조회 응답
// ApiResponse<MyCardDetailResponse>의 data 필드
export interface MyCardDetailResponse extends MyCardSummary {
	webUrl?: string;
	introduction?: string;
	designTemplate?: number;	// int32
	occurredAt: string;
}


// 내 명함 목록 조회 응답
// ApiResponse<MyCardListResponse>의 data 필드
export interface MyCardListResponse {
	cards: MyCardSummary[];
	occurredAt: string;
}


// 내 명함 삭제 응답
// ApiResponse<MyCardDeleteResponse>의 data 필드
export interface MyCardDeleteResponse {
	cardId: number; // int64
	occurredAt: string;
}


// 내 명함 수정 요청(PATCH)
export interface MyCardPatchRequest {
	nickname?: string;
	cardEmail?: string;
	personPhone?: string;
	companyPhone?: string;
	faxNum?: string;
	position?: string;
	organization?: string;
	address?: string;
	webUrl?: string;
	introduction?: string;
	profileImageUrl?: string;
	designTemplate?: number;	// int32
	isPublic?: boolean;
}


// 내 명함 수정 응답
// ApiResponse<MyCardPatchResponse>의 data 필드
export interface MyCardPatchResponse {
	cardId: number; // int64
	occurredAt: string;
}


// 내 명함 생성 요청
export type cardTypes = CardDesignType;
export interface MyCardCreateRequest extends MyCardPatchRequest {
	cardType?: CardDesignType;
}


// 내 명함 생성 응답
// ApiResponse<MyCardCreateResponse>의 data 필드
export interface MyCardCreateResponse {
	mainCardId: number; // int64
	occurredAt: string;
}

// 명함 수정 내역 응답
export interface CardHistoryResponse {
	historyId: number;
	fieldName: string;
	oldValue: string | null;
	newValue: string | null;
	createdAt: string;
}


// ============================================
// 명함 히스토리 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================
export interface ExchangeHistoryItem {
  relationId: number;
  name: string;
  position?: string;
  company?: string;
  profileImageUrl?: string;
  date: string;
  location?: string;
}

export interface WalletExchangeHistoryResponse {
  history: ExchangeHistoryItem[];
}