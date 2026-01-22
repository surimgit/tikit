import { API_BASE_URL } from '../config/api';

export interface FCMTokenPayload {
  fcmToken: string;
  platform: 'ANDROID' | 'IOS';
  deviceId: string;
}

export interface FCMTokenResponse {
  message?: string;
  [key: string]: any;
}

export async function registerFCMToken(accessToken: string, payload: FCMTokenPayload): Promise<FCMTokenResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/me/fcm-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증에 실패했습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`FCM 토큰 등록 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
