const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

export interface FindIdPayload {
  name: string;
  phoneNumber: string;
}

export interface FindIdResponse {
  maskedEmail?: string;
  [key: string]: any;
}

export async function findId(payload: FindIdPayload): Promise<FindIdResponse> {
  const response = await fetch(`${baseUrl}/api/v1/auth/find-id`, {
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
