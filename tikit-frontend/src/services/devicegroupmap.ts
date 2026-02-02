import { apiFetch } from "@/utils/http";
import type {
	NfcDeviceGroupMapCreateResponse,
	NfcDeviceGroupMapDeleteResponse,
	NfcDeviceGroupDeviceListResponse,
	NfcDeviceDeviceGroupListResponse,
} from "@/types/devicegroupmap";


// MAP-01 그룹-기기 매핑 추가
export const addDeviceToGroup = (accessToken: string, groupId: number, deviceId: number) =>
	apiFetch<NfcDeviceGroupMapCreateResponse>(`/api/v1/device-groups/${groupId}/devices/${deviceId}`, {
		method: "POST",
		accessToken,
	});


// MAP-02 그룹-기기 매핑 삭제
export const removeDeviceFromGroup = (accessToken: string, groupId: number, deviceId: number) =>
	apiFetch<NfcDeviceGroupMapDeleteResponse>(`/api/v1/device-groups/${groupId}/devices/${deviceId}`, {
		method: "DELETE",
		accessToken,
	});


// MAP-03 그룹별 기기 목록 조회
export const getDevicesByGroup = (accessToken: string, groupId: number) =>
	apiFetch<NfcDeviceGroupDeviceListResponse>(`/api/v1/device-groups/${groupId}/devices`, {
		method: "GET",
		accessToken,
	});


// MAP-04 기기별 그룹 목록 조회
export const getGroupsByDevice = (accessToken: string, deviceId: number) =>
	apiFetch<NfcDeviceDeviceGroupListResponse>(`/api/v1/devices/${deviceId}/device-groups`, {
		method: "GET",
		accessToken,
	});
