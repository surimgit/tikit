export interface AccountDeviceListItemResponse {
    deviceUid: string;
    createdAt: string;
}

export interface AccountDeviceListResponse {
    items: AccountDeviceListItemResponse[];
    totalCount: number; // int32
}

export interface AccountDeviceRegisterRequest {
    deviceUid: string;
}

export interface AccountDeviceRegisterResponse {
    deviceUid: string;
    createdAt: string;
}
