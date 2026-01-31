import { API_BASE_URL } from '@/config/api';
import { MyInfoResponse, UpdateMyInfoRequest } from '@/types/legacy/auth_copy';

export async function getMyInfo(accessToken: string): Promise<MyInfoResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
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
