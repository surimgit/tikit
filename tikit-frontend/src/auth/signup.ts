// const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:8080';
const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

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
  const response = await fetch(`${baseUrl}/api/v1/auth/signup`, {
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
