import { API_BASE_URL } from '@/config/api';
import { FindIdPayload, FindIdResponse } from '@/types/legacy/auth_copy';

export async function findId(payload: FindIdPayload): Promise<FindIdResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/find-id`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`아이디 찾기 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
