
import { apiFetch } from '@/utils/http';
import type {
  ExchangeSessionCreateRequest,
  ExchangeSessionCreateResponse,
  ExchangeGroupSessionCreateRequest,
  ExchangeGroupSessionCreateResponse,
  ExchangeGroupConfirmRequest,
  ExchangeGroupConfirmResponse,
} from '@/types/exchange';


// EX-01 교환 즉시 확정
export const createExchangeSession = (accessToken: string, data: ExchangeSessionCreateRequest) =>
  apiFetch<ExchangeSessionCreateResponse>('/api/v1/exchange/sessions', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(data),
  });


// EX-02 오픈 그룹 교환 세션 생성
export const createGroupExchangeSession = (accessToken: string, data: ExchangeGroupSessionCreateRequest) =>
  apiFetch<ExchangeGroupSessionCreateResponse>('/api/v1/exchange/sessions/group', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(data),
  });


// EX-03 오픈 그룹 교환 확정 (코드 입력)
export const confirmGroupExchange = (accessToken: string, data: ExchangeGroupConfirmRequest) =>
  apiFetch<ExchangeGroupConfirmResponse>('/api/v1/exchange/sessions/group/confirm', {
    method: 'POST',
    accessToken,
    body: JSON.stringify(data),
  });