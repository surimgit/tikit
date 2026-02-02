import { apiFetch } from "@/utils/http";
import type {
	SecurityAlertListResponse,
	SecurityAlertDetailResponse,
} from "@/types/securityalert";


// SEC-ALERT-01 보안 알림 목록 조회
export type SecurityAlertListParams = {
	page?: number;
	size?: number;
};
export const getSecurityAlerts = (accessToken: string, params?: SecurityAlertListParams) =>
	apiFetch<SecurityAlertListResponse>("/api/v1/security/alerts", {
		method: "GET",
		accessToken,
		params,
	});


// SEC-ALERT-02 보안 알림 상세 조회
export const getSecurityAlertDetail = (accessToken: string, alertId: number) =>
	apiFetch<SecurityAlertDetailResponse>(`/api/v1/security/alerts/${alertId}`, {
		method: "GET",
		accessToken,
	});
