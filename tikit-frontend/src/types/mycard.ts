// 내 명함 요약
export interface MyCardSummary {
  cardId: number; // int64
  cardType?: string;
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
}


// 내 명함 상세 응답
export interface MyCardDetailResponse extends MyCardSummary {
	address?: string;
	webUrl?: string;
	introduction?: string;
	designTemplate?: number;	// int32
	occurredAt: string;
}


// 내 명함 목록 조회 응답
export interface MyCardListResponse {
	cards: MyCardSummary[];
	occurredAt: string;
}


// 내 명함 삭제 응답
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
export interface MyCardPatchResponse {
	cardId: number; // int64
	occurredAt: string;
}


// 내 명함 생성 요청
export interface MyCardCreateRequest extends MyCardPatchRequest {
	cardType?: string;
}


// 내 명함 생성 응답
export interface MyCardCreateResponse {
	mainCardId: number; // int64
	occurredAt: string;
}