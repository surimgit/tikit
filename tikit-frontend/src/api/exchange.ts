import { ExchangeSession } from '@/app/state/app.types';
import { API_BASE_URL } from '@/config/api';

/**
 * 명함 교환 세션 생성
 * POST /api/v1/exchange/sessions
 * @param data - 교환 정보 (partnerUserId, myCardId, partnerCardId)
 * @param accessToken - 인증 토큰
 * @returns 교환 세션 정보 (sessionId, myOneTimeCode, expiresAt)
 */
export async function createExchangeSession(
  data: {
    partnerUserId: number;
    myCardId: number;
    partnerCardId: number;
  },
  accessToken: string
): Promise<ExchangeSession> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL이 설정되지 않았습니다');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/exchange/sessions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('인증이 만료되었습니다');
    }
    let errorText = '';
    try {
      errorText = await response.text();
    } catch (e) {
      // ignore
    }
    console.error('createExchangeSession error', {
      status: response.status,
      body: errorText,
      request: data,
    });
    throw new Error(
      `교환 세션 생성 실패: ${response.status}${errorText ? ` - ${errorText}` : ''}`
    );
  }

  const result: ExchangeSession = await response.json();
  console.log('createExchangeSession success', result);
  return result;
}

/**
 * NFC 교환 세션 확정
 * POST /api/v1/exchange/sessions/{sessionId}/confirm
 * @param sessionId - 교환 세션 ID
 * @param partnerOneTimeCode - 파트너의 1회 코드
 * @param accessToken - 인증 토큰
 * @returns 교환 완료 정보
 */
export async function confirmExchangeSession(
  sessionId: string,
  partnerOneTimeCode: string,
  accessToken: string
): Promise<{ success: boolean; partnerCard?: any }> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL이 설정되지 않았습니다');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/exchange/sessions/${sessionId}/confirm`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        partnerOneTimeCode,
      }),
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('인증이 만료되었습니다');
    }
    if (response.status === 400) {
      throw new Error('1회 코드가 일치하지 않습니다');
    }
    throw new Error(`교환 확정 실패: ${response.status}`);
  }

  const result = await response.json();
  return result;
}

/**
 * NFC 교환 완료 (기존 호환용)
 * @deprecated confirmExchangeSession 사용 권장
 */
export async function completeExchangeNFC(
  sessionId: string,
  accessToken: string
): Promise<void> {
  if (!API_BASE_URL) {
    throw new Error('API_BASE_URL이 설정되지 않았습니다');
  }

  const response = await fetch(
    `${API_BASE_URL}/api/v1/exchange/sessions/${sessionId}/complete`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('인증이 만료되었습니다');
    }
    throw new Error(`교환 완료 실패: ${response.status}`);
  }
}
