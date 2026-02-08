// ============================================
// 명함첩 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

// 명함첩 삭제 응답
// ApiResponse<WalletDeleteResponse>의 data 필드
export interface WalletDeleteResponse {
  cardId: number; // int64
  occurredAt: string;
}


// 명함첩 복구 응답
export interface WalletRestoreResponse {
  cardId: number; // int64
  occurredAt: string;
}


// 휴지통 목록 조회 응답
// ApiResponse<WalletTrashListResponse>의 data 필드
export interface WalletTrashListResponse {
	cards: WalletCardSummary[];
	occurredAt: string;
}

// 명함첩 동기화 응답
// ApiResponse<WalletSyncResponse>의 data 필드
export interface WalletSyncResponse {
	lastUpdateId: number; // int64
	pendingCardIds?: number[];
	// 변경된 명함 목록(없으면 빈 리스트)
	cards: WalletCardSummary[];
	occurredAt: string;
}




// 명함첩 목록 조회 응답
// ApiResponse<WalletCardListResponse>의 data 필드
export interface WalletCardListResponse {
	cards: WalletCardSummary[];
	occurredAt: string;
}


// 명함첩 상세 조회 응답
// ApiResponse<WalletCardDetailResponse>의 data 필드
export interface WalletCardDetailResponse extends WalletCardSummary {
	address?: string;
	webUrl?: string;
	introduction?: string;
	occurredAt: string;
}


// 명함첩 명함 요약 (WalletCardListResponse와 WalletCardDetailResponse에 포함)
export interface WalletCardSummary {
	cardId: number; // int64
	cardType?: string;
	nickname?: string;
	cardEmail?: string;
	personPhone?: string;
	companyPhone?: string;
	faxNum?: string;
	position?: string;
	organization?: string;
	address?: string;
	profileImageUrl?: string;
	status?: string;
	memo?: string;
	tags?: string;
	folderId?: number;	// int64
	meetAt?: string;
	meetPlaceName?: string;
	meetPlaceAddr?: string;
	meetKakaoPlaceId?: string;
	meetLat?: number;
	meetLng?: number;
}


// 만난 장소 조회 응답
// ApiResponse<MetPlaceLocationResponse>의 data 필드
export interface MetPlaceLocationResponse {
	cardId: number; // int64
	meetAt?: string;
	meetPlaceName?: string;
	meetPlaceAddr?: string;
	meetKakaoPlaceId?: string;
	meetLat?: number;
	meetLng?: number;
	occurredAt: string;
}


// 명함 주인 id 찾기 응답
export interface WalletFindCardOwnerResponse {
	cardId: number; // int64
	ownerUserId: number; // int64
	occurredAt: string;
}