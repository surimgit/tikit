import { API_BASE_URL } from '@/config/api';
import { LoginPayload, LoginResponse } from '@/types/legacy/auth_copy';

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`로그인 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
