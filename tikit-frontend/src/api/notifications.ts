import { API_BASE_URL } from '@/config/api';
import { Notification } from '@/types/legacy';
import { NotificationResponse } from '@/types/notification';

const parseList = (raw: any): NotificationResponse[] => {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.data)) return raw.data;
  if (Array.isArray(raw?.notifications)) return raw.notifications;
  if (Array.isArray(raw?.data?.notifications)) return raw.data.notifications;
  return [];
};

const toNotification = (n: NotificationResponse): Notification => ({
  id: String(n.id ?? n.notificationId ?? ''),
  type: n.type as any ?? 'card_updated',
  title: n.title ?? '',
  message: n.message ?? '',
  cardId: n.cardId ?? 0,
  cardName: n.cardName ?? '',
  timestamp: n.timestamp ? new Date(n.timestamp) : new Date(),
  isRead: Boolean(n.isRead),
  changeDetails: n.changeDetails ?? [],
});

export async function fetchNotifications(accessToken: string): Promise<Notification[]> {
  if (!API_BASE_URL) throw new Error('API base URL이 설정되지 않았습니다.');
  const res = await fetch(`${API_BASE_URL}/api/v1/notifications`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`알림 조회 실패 (${res.status}): ${msg || '알 수 없는 오류'}`);
  }
  const raw = await res.json();
  return parseList(raw).map(toNotification);
}

export async function fetchNotificationDetail(accessToken: string, id: string): Promise<Notification> {
  if (!API_BASE_URL) throw new Error('API base URL이 설정되지 않았습니다.');
  const res = await fetch(`${API_BASE_URL}/api/v1/notifications/${id}`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`알림 상세 조회 실패 (${res.status}): ${msg || '알 수 없는 오류'}`);
  }
  const raw = await res.json();
  return toNotification(Array.isArray(raw) ? raw[0] : raw?.data ?? raw);
}

export async function markAllNotificationsRead(accessToken: string): Promise<void> {
  if (!API_BASE_URL) throw new Error('API base URL이 설정되지 않았습니다.');
  const res = await fetch(`${API_BASE_URL}/api/v1/notifications/read-all`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`알림 모두 읽음 처리 실패 (${res.status}): ${msg || '알 수 없는 오류'}`);
  }
}

export async function deleteAllNotifications(accessToken: string): Promise<void> {
  if (!API_BASE_URL) throw new Error('API base URL이 설정되지 않았습니다.');
  const res = await fetch(`${API_BASE_URL}/api/v1/notifications`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    const msg = await res.text();
    throw new Error(`알림 전체 삭제 실패 (${res.status}): ${msg || '알 수 없는 오류'}`);
  }
}
