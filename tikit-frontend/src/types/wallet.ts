// 명함 삭제
// 휴지통 영구 삭제
// 명함첩 삭제/영구삭제 응답
export interface WalletDeleteResponse {
  cardId: number; // int64
  occurredAt: string;
}


// 휴지통 리스트 가져오기
// 휴지통 목록 조회 응답
export interface WalletTrashListResponse {
	cards: WalletCardSummary[];
	occurredAt: string;
}

// 명함첩 업데이트 체크
// 명함첩 동기화 응답
export interface WalletSyncResponse {
	lastUpdatedId: number; // int64
	pendingCardIds?: number[];
	// 변경된 명함 목록(없으면 빈 리스트)
	cards: WalletCardSummary[];
	occurredAt: string;
}


// 최초 전체 동기화


// 명함첩 목록 조회
// 명함첩 목록 조회 응답
export interface WalletCardListResponse {
	cards: WalletCardSummary[];
	occurredAt: string;
}


// 명함첩 상세 조회
// 명함첩 상세 조회 응답
export interface WalletCardDetailResponse extends WalletCardSummary {
	address?: string;
	webUrl?: string;
	introduction?: string;
	occurredAt: string;
}


// 명함첩 명함 요약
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


// 만난 장소 조회
// 만난 장소 조회 응답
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