import { apiFetch } from "@/utils/http";
import type {
	NfcDeviceGroupCreateRequest,
	NfcDeviceGroupCreateResponse,
} from "@/types/devicegroup";


// GROUP-01 권한 그룹 생성
export const createDeviceGroup = (accessToken: string, data: NfcDeviceGroupCreateRequest) =>
	apiFetch<NfcDeviceGroupCreateResponse>("/api/v1/device-groups", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});
