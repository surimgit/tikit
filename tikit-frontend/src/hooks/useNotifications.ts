import { useEffect, useMemo, useState } from 'react';
import { NotificationItem } from '@/types/notification';
import { deleteAllNotifications, getNotifications, markAllNotificationsAsRead } from '@/services/notification';
import { isSuccess } from '@/utils/http';

type Options = { isLoggedIn?: boolean; accessToken?: string | null };

export type UseNotificationsReturn = {
  notifications: NotificationItem[];
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  unreadCount: number;
  markAsRead: (id: number) => void;
  markAllAsRead: () => Promise<void>;
  deleteAll: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useNotifications(initial?: NotificationItem[], opts?: Options): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial ?? []);
  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  const markAsRead = (id: number): void => {
    setNotifications(prev => prev.map(n => (n.notificationId === id ? { ...n, isRead: true } : n)));
  };

  const refresh = async (): Promise<void> => {
    if (!opts?.isLoggedIn || !opts?.accessToken) {
      console.log('[알림] 로그인 안됨 또는 토큰 없음, refresh 스킵');
      return;
    }
    console.log('[알림] API 호출 시작...');
    try {
      const result = await getNotifications(opts.accessToken);
      console.log('[알림] API 응답:', result);
      
      if (isSuccess(result)) {
        console.log('[알림] ✅ 성공:', result.data.items.length, '개');
        setNotifications(result.data.items || []);
      } else {
        console.error('[알림] ❌ 실패:', result.message);
      }
    } catch (error) {
      console.error('[알림] ❌ 에러:', error);
    }
  };

  const markAllAsRead = async (): Promise<void> => {
    if (opts?.accessToken) {
      const result = await markAllNotificationsAsRead(opts.accessToken, {});
      if (isSuccess(result)) {
        console.log('모든 알림 읽음 처리 성공');
      }
    }
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteAll = async (): Promise<void> => {
    if (opts?.accessToken) {
      const result = await deleteAllNotifications(opts.accessToken, new Date().toISOString());
      if (isSuccess(result)) {
        console.log('모든 알림 삭제 성공');
      }
    }
    setNotifications([]);
  };

  useEffect(() => {
    refresh().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts?.isLoggedIn, opts?.accessToken]);

  return { notifications, setNotifications, unreadCount, markAsRead, markAllAsRead, deleteAll, refresh };
}
