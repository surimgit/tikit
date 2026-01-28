import { API_BASE_URL } from '../config/api';

export interface ExchangeSessionRequest {
  partnerUserId: number;
  myCardId: number;
  partnerCardId: number;
}

export interface ExchangeSessionResponse {
  status: string;
  confirmedAt: string;
}

/**
 * POST /api/v1/exchange/sessions
 * NFC 명함 교환을 즉시 확정합니다.
 * Reader쪽에서 호출하여 양방향 동시 명함 추가를 처리합니다.
 *
 * @param request - 교환 요청 정보
 * @param accessToken - 사용자 인증 토큰
 * @returns 교환 확정 응답
 */
export async function createExchangeSession(
  request: ExchangeSessionRequest,
  accessToken: string
): Promise<ExchangeSessionResponse> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/exchange/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(request),
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증이 만료되었습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 교환 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  const data = await response.json();
  return {
    status: data.status || 'CONFIRMED',
    confirmedAt: data.confirmedAt || new Date().toISOString(),
  };
}
