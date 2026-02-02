import { apiFetch } from "@/utils/http";
import type { 
  PassVerifyRequest, 
  PassVerifyResponse,
  PassTicketRequest,
  PassTicketResponse,
  PassTicketExchangeRequest,
  PassTicketExchangeResponse
} from "@/types/pass";

// 1. [POST] 출입권 태깅 검증
// URL: /api/v1/pass/verify
export const verifyPassTagging = (deviceToken: string, data: PassVerifyRequest) =>
  apiFetch<PassVerifyResponse>("/api/v1/pass/verify", {
    method: "POST",
    body: JSON.stringify(data),
    headers: {
      "X-Device-Token": deviceToken,
    },
  });

// 2. [POST] 출입 티켓 발급
// URL: /api/v1/pass/tickets
export const issuePassTicket = (data: PassTicketRequest) =>
  apiFetch<PassTicketResponse>("/api/v1/pass/tickets", {
    method: "POST",
    body: JSON.stringify(data),
  });

// 3. [POST] 티켓 교환 (토큰 발급)
// URL: /api/v1/pass/tickets/exchange
export const exchangePassTicket = (data: PassTicketExchangeRequest) =>
  apiFetch<PassTicketExchangeResponse>("/api/v1/pass/tickets/exchange", {
    method: "POST",
    body: JSON.stringify(data),
  });