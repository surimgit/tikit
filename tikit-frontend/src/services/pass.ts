import { apiFetch } from "@/utils/http";
import type { 
  // PassVerifyRequest, 
  // PassVerifyResponse,
  PassDetailResponse,
  PassListResponse
} from "@/types/pass";

// 이거 출입증 장비가 보내는거일걸요?? - by.윤성
// // [POST] 출입권 태깅 검증
// // URL: /api/v1/pass/verify
// export const verifyPassTagging = (deviceToken: string, data: PassVerifyRequest) =>
//   apiFetch<PassVerifyResponse>("/api/v1/pass/verify", {
//     method: "POST",
//     body: data,
//     headers: {
//       "X-Device-Token": deviceToken,
//     },
//   });


// [GET] 출입증 상세 조회
// URL: /api/v1/pass/{passId}
export const getPassDetail = (accessToken: string, passId: number) =>
  apiFetch<PassDetailResponse>(`/api/v1/pass/${passId}`, {
    method: "GET",
    accessToken,
  });


// 임시 출입증 목록 조회
export type GetPassListParams = {
  userId: number;
};
export const getPassList = (accessToken: string, params: GetPassListParams) =>
  apiFetch<PassListResponse>("/api/v1/pass", {
    method: "GET",
    accessToken,
    params
  });