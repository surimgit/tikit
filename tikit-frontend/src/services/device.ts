import { apiFetch } from "@/utils/http";
import type {
	NfcDeviceRegisterRequest,
	NfcDeviceRegisterResponse,
	NfcDeviceTokenReissueResponse,
	NfcDeviceListResponse,
} from "@/types/device";


// DEVICE-01 장비 등록
export const registerDevice = (accessToken: string, data: NfcDeviceRegisterRequest) =>
	apiFetch<NfcDeviceRegisterResponse>("/api/v1/devices", {
		method: "POST",
		accessToken,
		body: data
	});


// DEVICE-02 장비 인증 토큰 재발급
export const reissueDeviceToken = (accessToken: string, deviceId: number) =>
	apiFetch<NfcDeviceTokenReissueResponse>(`/api/v1/devices/${deviceId}/token/reissue`, {
		method: "POST",
		accessToken,
	});

// [Mock] 내 장비 목록 조회 (데모용)
export const getMyDevices = async (accessToken: string) => {
	// 실제 API가 없으므로 가짜 데이터 반환(정문 게이트는 실제 데이터 하드코딩, 나머지는 더미 데이터)
	return {
		data: [
			{ deviceId: 6, name: "정문 게이트", locationName: "본관 1층" },
			{ deviceId: 1002, name: "후문 게이트", locationName: "별관 1층" },
			{ deviceId: 1003, name: "VIP 회의실", locationName: "3층 회의실" },
		],
		success: true
	};
};


// 내 장비 목록 조회
// export const getMyDevices = (accessToken: string) =>
// 	apiFetch<NfcDeviceListResponse>("/api/v1/devices/my", {
// 		method: "GET",
// 		accessToken,
// 	});
