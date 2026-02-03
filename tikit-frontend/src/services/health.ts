import { apiFetch } from "@/utils/http";


// 헬스 체크 응답
export interface HealthData {
	status?: string;
	version?: string;
}


// 서버 헬스 체크
export const checkHealth = () =>
	apiFetch<HealthData>("/api/v1/health", {
		method: "GET",
	});
