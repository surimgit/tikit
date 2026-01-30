import { Alert } from 'react-native';
import { API_BASE_URL } from '../config/api';
import { ExchangeSessionCreateRequest, ExchangeSessionCreateResponse, ExchangeConfirmRequest, ExchangeConfirmResponse } from '@/types/api';

// Legacy 타입 (호환성 유지)
export type ExchangeSessionRequest = ExchangeSessionCreateRequest;
export type ExchangeSessionResponse = ExchangeSessionCreateResponse;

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
    const err = 'API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.';
    console.error('[API] ❌', err);
    throw new Error(err);
  }

  const url = `${API_BASE_URL}/api/v1/exchange/sessions`;
  
  console.log('[API] 🌐 ===== Exchange API 호출 시작 =====');
  console.log('[API] 📍 URL:', url);
  console.log('[API] 📤 Method: POST');
  console.log('[API] 📦 Request Body:', JSON.stringify(request, null, 2));
  console.log('[API] 🔑 Token Length:', accessToken.length);

  // Alert로 요청 정보 표시
  const alertMessage = `📤 서버 요청 정보

🌐 URL: ${url}

📦 Request Body:
${JSON.stringify(request, null, 2)}

🔑 Authorization:
Bearer ${accessToken.substring(0, 30)}...

📋 Headers:
- Content-Type: application/json`;

  Alert.alert('🚀 Exchange API 호출', alertMessage, [{ text: 'OK' }]);

  let response;
  try {
    console.log('[API] 🚀 fetch 호출 중...');
    response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(request),
    });
    console.log('[API] ✅ fetch 응답 받음');
  } catch (networkError: any) {
    console.error('[API] ❌ 네트워크 에러 (fetch 실패):', networkError);
    console.error('[API] 📍 에러 메시지:', networkError?.message);
    console.error('[API] 📍 에러 타입:', networkError?.name);
    throw new Error(`네트워크 연결 실패: ${networkError?.message || '알 수 없는 오류'}`);
  }

  console.log('[API] 📥 Response Status:', response.status, response.statusText);
  console.log('[API] 📋 Response Headers:', {
    contentType: response.headers.get('content-type'),
    contentLength: response.headers.get('content-length'),
  });

  if (response.status === 401) {
    const message = await response.text();
    console.error('[API] ❌ 인증 실패 (401)');
    console.error('[API] 📍 응답 내용:', message);
    throw new Error(message || '인증이 만료되었습니다. 다시 로그인해주세요.');
  }

  if (response.status === 400) {
    const message = await response.text();
    console.error('[API] ❌ 잘못된 요청 (400)');
    console.error('[API] 📍 응답 내용:', message);
    throw new Error(`요청 데이터 오류: ${message || 'partnerUserId, myCardId, partnerCardId를 확인하세요'}`);
  }

  if (response.status === 404) {
    const message = await response.text();
    console.error('[API] ❌ 리소스 없음 (404)');
    console.error('[API] 📍 응답 내용:', message);
    throw new Error(`명함이나 사용자를 찾을 수 없습니다: ${message}`);
  }

  if (!response.ok) {
    const message = await response.text();
    console.error('[API] ❌ API 오류 (' + response.status + ')');
    console.error('[API] 📍 응답 내용:', message);
    throw new Error(`명함 교환 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  let data;
  try {
    const textData = await response.text();
    console.log('[API] 📝 응답 텍스트:', textData.substring(0, 200));
    data = JSON.parse(textData);
    console.log('[API] ✅ JSON 파싱 성공');
  } catch (parseError: any) {
    console.error('[API] ❌ 응답 파싱 실패:', parseError);
    throw new Error(`서버 응답 파싱 실패: ${parseError?.message}`);
  }

  console.log('[API] ✅ Response Data:', JSON.stringify(data, null, 2));
  console.log('[API] 🎉 명함 교환 API 호출 성공!');
  
  return {
    sessionId: data.sessionId || data.id || 'unknown',
    myUserId: data.myUserId || 0,
    partnerUserId: data.partnerUserId || 0,
    myCardId: data.myCardId || 0,
    partnerCardId: data.partnerCardId || 0,
    status: data.status || 'CONFIRMED',
    createdAt: new Date().toISOString(),
  };
}
