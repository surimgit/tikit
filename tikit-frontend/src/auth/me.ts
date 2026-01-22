import { API_BASE_URL } from '@/config/api';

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

export interface UpdateMyInfoRequest {
  name?: string;
  phoneNumber?: string;
  deviceUuid?: string;
  [key: string]: any;
}

export async function fetchMyInfo(accessToken: string): Promise<MyInfoResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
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

  const jsonData = await response.json();
  // 백엔드가 { data: {...} } 형식으로 감싸서 반환하는 경우 처리
  return jsonData.data || jsonData;
}

export async function updateMyInfo(accessToken: string, data: UpdateMyInfoRequest): Promise<MyInfoResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증에 실패했습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 정보 수정 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  const jsonData = await response.json();
  // 백엔드가 { data: {...} } 형식으로 감싸서 반환하는 경우 처리
  return jsonData.data || jsonData;
}
