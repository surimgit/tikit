import { apiFetch } from "@/utils/http";
import type { 
  PassVerifyRequest, 
  PassVerifyResponse
} from "@/types/pass";

// [POST] 출입권 태깅 검증
// URL: /api/v1/pass/verify
export const verifyPassTagging = (deviceToken: string, data: PassVerifyRequest) =>
  apiFetch<PassVerifyResponse>("/api/v1/pass/verify", {
    method: "POST",
    body: data,
    headers: {
      "X-Device-Token": deviceToken,
    },
  });