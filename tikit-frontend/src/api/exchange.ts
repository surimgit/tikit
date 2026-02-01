
import { API_BASE_URL } from '../config/api';
import { ExchangeSessionCreateRequest, ExchangeSessionCreateResponse } from '@/types/exchange';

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
  request: ExchangeSessionCreateRequest,
  accessToken: string
): Promise<ExchangeSessionCreateResponse> {
  if (!API_BASE_URL) {
    const err = 'API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.';
    console.error(err);
    throw new Error(err);
  }

  const url = `${API_BASE_URL}/api/v1/exchange/sessions`;

  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(request),
    });
    console.log('fetch 응답 받음');
  } catch (networkError: any) {
    console.error('네트워크 에러 (fetch 실패):', networkError);
    console.error('에러 메시지:', networkError?.message);
    console.error('에러 타입:', networkError?.name);
    throw new Error(`네트워크 연결 실패: ${networkError?.message || '알 수 없는 오류'}`);
  }

  // 응답 실패시 디버깅용 로그 출력
  if (!response.ok) {
    const message = await response.text();
    console.error(`API 응답 실패: [Error Code: ${response.status}]`);
    console.error('API 응답 내용:', message);
    throw new Error(`명함 교환 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  let data;
  try {
    data = await response.json();
    console.log('JSON 파싱 성공');
  } catch (parseError: any) {
    console.error('[API] 응답 파싱 실패:', parseError);
    throw new Error(`서버 응답 파싱 실패: ${parseError?.message}`);
  }

  console.log('명함 교환 API 호출 성공!');
  
  return {
    status: data.status || '백엔드에서 안보냄',
    confirmedAt: data.confirmedAt || '백엔드에서 안보냄'
  };
}
