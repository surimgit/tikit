import { apiFetch } from "@/utils/http";
import type {
	NfcDeviceRegisterRequest,
	NfcDeviceRegisterResponse,
	NfcDeviceTokenReissueResponse,
} from "@/types/device";


// DEVICE-01 장비 등록
export const registerDevice = (accessToken: string, data: NfcDeviceRegisterRequest) =>
	apiFetch<NfcDeviceRegisterResponse>("/api/v1/devices", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});


// DEVICE-02 장비 인증 토큰 재발급
export const reissueDeviceToken = (accessToken: string, deviceId: number) =>
	apiFetch<NfcDeviceTokenReissueResponse>(`/api/v1/devices/${deviceId}/token/reissue`, {
		method: "POST",
		accessToken,
	});
