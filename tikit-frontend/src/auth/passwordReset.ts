import { API_BASE_URL } from '../config/api';

export interface PasswordResetPayload {
  email: string;
  name: string;
  phoneNumber: string;
  newPassword: string;
  verifyCode: string;
}

export interface PasswordResetResponse {
  success?: boolean;
  message?: string;
  [key: string]: any;
}

export async function resetPassword(payload: PasswordResetPayload): Promise<PasswordResetResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/password/reset`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`비밀번호 재설정 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}

// 인증번호 발송 API (필요 시)
export async function sendVerificationCode(email: string, phoneNumber: string): Promise<any> {
  const response = await fetch(`${API_BASE_URL}/api/v1/auth/verification/send`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, phoneNumber }),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`인증번호 발송 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
