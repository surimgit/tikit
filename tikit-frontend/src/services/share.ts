import { apiFetch } from "@/utils/http";
import type {
	ShareDecisionResponse,
	NewCardShareRequest,
	NewCardShareCreateResponse,
	NewCardShareDecisionRequest,
	NewCardShareDecisionResponse,
	ShareCodeCreateRequest,
	ShareCodeCreateResponse,
	ShareRedeemResponse,
	ShareDecisionRequest
} from "@/types/share";

// 신규 명함 수신 수락/거절
export const respondToShareDecision = (accessToken: string, requestId: string, data: ShareDecisionRequest) =>
	apiFetch<ShareDecisionResponse>(`/api/v1/shares/requests/${requestId}/decision`, {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 새 명함 공유 요청 생성
export const createNewCardShare = (accessToken: string, data: NewCardShareRequest) =>
	apiFetch<NewCardShareCreateResponse>("/api/v1/shares/requests/new-card", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 새 명함 공유 요청 수락/거절
export const decideNewCardShare = (accessToken: string, requestId: string, data: ShareDecisionRequest) =>
	apiFetch<NewCardShareDecisionResponse>(`/api/v1/shares/requests/new-card/${requestId}/decision`, {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 단체 공유 코드 생성
export const createShareCode = (accessToken: string, data: ShareCodeCreateRequest) =>
	apiFetch<ShareCodeCreateResponse>("/api/v1/shares/codes", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// 공유 코드로 명함 받기
export const redeemShareCode = (accessToken: string, shareCode: number) =>
	apiFetch<ShareRedeemResponse>(`/api/v1/shares/codes/${shareCode}/redeem`, {
		method: "POST",
		accessToken,
	});