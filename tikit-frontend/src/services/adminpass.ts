import { apiFetch } from "@/utils/http";
import type {
  PassAdminIssueRequest,
  PassAdminIssueResponse,
  PassAdminRevokeRequest,
  PassAdminRevokeResponse
} from "@/types/adminpass";

// 1. [POST] 관리자 임시 출입증 발급
// URL: /api/v1/pass/admin/passes
export const issueAdminPass = (accessToken: string, data: PassAdminIssueRequest) =>
  apiFetch<PassAdminIssueResponse>("/api/v1/pass/admin/passes", {
    method: "POST",
    accessToken,
    body: data,
  });

// 2. [POST] 관리자 출입 권한 회수
// URL: /api/v1/pass/admin/passes/{passId}/revoke
export const revokeAdminPass = (accessToken: string, passId: number, data: PassAdminRevokeRequest) =>
  apiFetch<PassAdminRevokeResponse>(`/api/v1/pass/admin/passes/${passId}/revoke`, {
    method: "POST",
    accessToken,
    body: data,
  });
