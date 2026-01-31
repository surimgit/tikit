import { API_BASE_URL } from '@/config/api';
import { SignupPayload, SignupResponse } from '@/types/legacy/auth_copy';

export async function signup(payload: SignupPayload): Promise<SignupResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/signup`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`Signup failed (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
