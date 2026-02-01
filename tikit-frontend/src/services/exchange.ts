
import { API_BASE_URL } from '@/config/api';
import { ExchangeSessionCreateRequest, ExchangeSessionCreateResponse } from '@/types/exchange';
import { apiFetch } from '@/utils/http';

/**
 * POST /api/v1/exchange/sessions
 * NFC 명함 교환을 즉시 확정합니다.
 * Reader쪽에서 호출하여 양방향 동시 명함 추가를 처리합니다.
 *
 * @param request - 교환 요청 정보
 * @param accessToken - 사용자 인증 토큰
 * @returns 교환 확정 응답
 */


export const createExchangeSession = (accessToken: string, data: ExchangeSessionCreateRequest) =>
  apiFetch<ExchangeSessionCreateResponse>('/api/v1/exchange/sessions', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(data),
  });