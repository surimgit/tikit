import { apiFetch } from "@/utils/http";
import type {
	NotificationDeleteAllResponse,
	NotificationDetailResponse,
	NotificationListResponse,
	NotificationReadAllRequest,
	NotificationReadAllResponse
} from "@/types/notification";


// 알림 전체 삭제
export const deleteAllNotifications = (accessToken: string, upToOccurredAt: string) =>
  apiFetch<NotificationDeleteAllResponse>("/api/v1/notifications", {
    method: "DELETE",
    accessToken,
    params: { upToOccurredAt }, // ✅ query string
  });



// 알림 목록 조회
export type ViewNotificationsParams = {
	onlyUnread?: boolean; // 기본값 false
	page?: number;      	// 기본값 0
	size?: number;				// 기본값 20, 최대 50
}
export const getNotifications = (accessToken: string, params?: ViewNotificationsParams) =>
	apiFetch<NotificationListResponse>("/api/v1/notifications", {
		method: "GET",
		accessToken,
		params,
	});


// 알림 상세 조회
export const getNotificationDetail = (accessToken: string, notificationId: number) =>
	apiFetch<NotificationDetailResponse>(`/api/v1/notifications/${notificationId}`, {
		method: "GET",
		accessToken,
	});


// 알림 모두 읽음 처리
export const markAllNotificationsAsRead = (accessToken: string, data: NotificationReadAllRequest) =>
	apiFetch<NotificationReadAllResponse>("/api/v1/notifications/read-all", {
		method: "POST",
		accessToken,
		body: JSON.stringify(data),
	});