import { API_BASE_URL } from '../config/api';

export interface SignupPayload {
  loginId: string;
  password: string;
  name: string;
  email: string;
  phoneNumber: string;
  deviceUuid?: string;
}

export interface SignupResponse {
  id?: string;
  loginId?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: any;
}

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
