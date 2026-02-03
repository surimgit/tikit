// ============================================
// 명함 공유 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

export type ShareDecision = "ACCEPT" | "REJECT";
export interface ShareDecisionRequest {
	decision: ShareDecision;
}
// // 새 명함 공유 요청 수락/거절 요청 ShareDecisionRequest와 동일
// export interface NewCardShareDecisionRequest {
// 	decision: ShareDecision;// >= 1 characters
// }


// 신규 명함 수신 수락/거절 응답
// ApiResponse<ShareDecisionResponse>의 data 필드
export interface ShareDecisionResponse {
	requestId: string;
	status: ShareDecision;
	walletUpdateId?: number; // int64
}
// // 새 명함 공유 요청 결정 결과
// // 신규 명함 수신 수락/거절 응답과 동일
// export interface NewCardShareDecisionResponse {
// 	requestId?: string;
// 	status?: ShareDecision;
// 	walletUpdateId?: number; // int64
// }


// 새 명함 공유 요청 생성 DTO
export interface NewCardShareRequest {
	baseCardId?: number; // int64
	newCardId: number; // int64
}


// 새 명함 공유 요청 생성 응답
// ApiResponse<NewCardShareCreateResponse>의 data 필드
export interface NewCardShareCreateResponse {
	requestCount?: number;	// int32
	skippedCount?: number;	// int32
}




// 단체 공유 코드 생성 요청
export interface ShareCodeCreateRequest {
	myCardId: number; // int64
}


// 단체 공유 코드 생성 응답
// ApiResponse<ShareCodeCreateResponse>의 data 필드
export interface ShareCodeCreateResponse {
	shareCode: number; // int32
	myCardId: number; // int64
	expiresAt: string; // date-time
}


// 공유 코드로 명함 받기 응답
// ApiResponse<ShareRedeemResponse>의 data 필드
export type ShareRedeemStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
export interface ShareRedeemResponse {
	requestId: string;
	status: ShareRedeemStatus;
}