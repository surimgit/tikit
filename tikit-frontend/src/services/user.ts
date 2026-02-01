import { apiFetch } from "@/utils/http";
import type { UserMeResponse, UserWithdrawResponse, UserMePatchRequest } from "@/types/user";
import type { FCMTokenRequest, FCMTokenResponse } from "@/types/fcm";

// 회원 탈퇴
export const deleteMyAccount = (accessToken: string) =>
  apiFetch<UserWithdrawResponse>("/api/v1/users/me", { 
    method: "DELETE",
    accessToken
   });


// 내 정보 조회
export const getMyInfo = (accessToken: string) =>
  apiFetch<UserMeResponse>("/api/v1/users/me", { 
    method: "GET",
    accessToken
  });


// 내 정보 수정
export const updateMyInfo = (accessToken: string, data: UserMePatchRequest) =>
  apiFetch<UserMeResponse>("/api/v1/users/me", {
    method: "PATCH",
    accessToken,
    body: JSON.stringify(data),
  });


// FCM 토큰 등록/갱신
export const registerOrUpdateFCMToken = (accessToken: string, data: FCMTokenRequest) =>
  apiFetch<FCMTokenResponse>("/api/v1/users/me/fcm-token", {
    method: "PUT",
    accessToken,
    body: JSON.stringify(data),
  });