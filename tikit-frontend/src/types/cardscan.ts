// ============================================
// 명함 스캔 API Response 타입들
// (모두 ApiResponse<T>의 data 필드 타입)
// ============================================

export type CardScanStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED" | "DONE" | "PROCESSING";

export interface ScanItem {
    text: string;
    label: string;
    confidence: number;
}

// 명함 스캔 결과 조회 응답
// ApiResponse<CardScanResultResponse>의 data 필드
export interface CardScanResultResponse {
	jobId: string;
	status: CardScanStatus;
	name?: string;
	email?: string;
	phoneNumber?: string;
	organization?: string;
	position?: string;
    items?: ScanItem[];
	occurredAt: string;
}


// 명함 스캔 요청(이미지 업로드)
export interface CardScanRequest {
	image: string; // binary, 명함 이미지 파일
}


// 명함 스캔 요청 응답
// ApiResponse<CardScanResponse>의 data 필드
export interface CardScanResponse {
	jobId: string;
	status: CardScanStatus;
	name?: string;
	email?: string;
	phoneNumber?: string;
	companyPhone?: string;
	faxNum?: string;
	organization?: string;
	position?: string;
	address?: string;
	webUrl?: string;
	occurredAt: string;
}