export type PlatformType = 'ANDROID' | 'IOS';

// USER-03 FCM 토큰 등록/갱신 요청
export interface FCMTokenRequest {
	fcmToken: string;
	platform: PlatformType;
	deviceUuid?: string;
}


// USER-03 FCM 토큰 등록/갱신 응답 data
export interface FCMTokenResponse {
	result: string;
}