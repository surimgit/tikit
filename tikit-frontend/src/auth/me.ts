const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

export interface MyInfoResponse {
  userId: number;
  loginId: string;
  email: string;
  name: string;
  phoneNumber: string;
  provider: string;
  deviceUuid: string;
  isAdmin: boolean;
  occurredAt: string;
  [key: string]: any;
}

export async function fetchMyInfo(accessToken: string): Promise<MyInfoResponse> {
  const response = await fetch(`${baseUrl}/api/v1/users/me`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증에 실패했습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 정보 조회 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
