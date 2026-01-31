// 스캔 결과 조회 응답
// status: PENDING, IN_PROGRESS, COMPLETED, FAILED 타입 처리
export type CardScanStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
export interface CardScanResultResponse {
	jobId: string;
	status: CardScanStatus;
	name?: string;
	email?: string;
	phoneNumber?: string;
	organization?: string;
	position?: string;
	occurredAt: string;
}


// 명함 스캔 요청(이미지 업로드)
export interface CardScanRequest {
	image: string; // binary, 명함 이미지 파일
}


// 명함 스캔 요청 응답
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