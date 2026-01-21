const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

export interface LoginPayload {
  loginId: string;
  password: string;
}

export interface LoginResponse {
  id?: string;
  loginId?: string;
  name?: string;
  email?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: any;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const response = await fetch(`${baseUrl}/api/v1/auth/login`, {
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
