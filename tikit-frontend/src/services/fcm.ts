import { apiFetch } from "@/utils/http";
import { FCMTokenRequest, FCMTokenResponse } from "@/types/fcm";


// FCM 토큰 등록/갱신
export const registerOrUpdateFCMToken = (accessToken: string, data: FCMTokenRequest) =>
  apiFetch<FCMTokenResponse>("/api/v1/users/me/fcm-token", {
    method: "PUT",
    accessToken,
    body: data,
  });