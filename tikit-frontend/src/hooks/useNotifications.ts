import { useEffect, useMemo, useState } from 'react';
import { Notification } from '@/types';
import { deleteAllNotifications, fetchNotifications, markAllNotificationsRead } from '@/api/notifications';

type Options = { isLoggedIn?: boolean; accessToken?: string | null };

export type UseNotificationsReturn = {
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => Promise<void>;
  deleteAll: () => Promise<void>;
  refresh: () => Promise<void>;
};

export function useNotifications(initial?: Notification[], opts?: Options): UseNotificationsReturn {
  // 개발 모드에서만 사용되는 테스트용 더미 데이터
  const dummyNotifications: Notification[] = __DEV__ ? [
    {
      id: '1',
      title: '새로운 명함 교환 요청',
      message: '김철수님이 명함 교환을 요청했습니다.',
      timestamp: new Date(Date.now() - 1000 * 60 * 5), // 5분 전
      isRead: false,
      type: 'card_exchanged',
      cardId: '1',
      cardName: '김철수',
    },
    {
      id: '2',
      title: '명함 정보 업데이트',
      message: '이영희님의 명함 정보가 업데이트되었습니다.',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2시간 전
      isRead: false,
      type: 'card_updated',
      cardId: '2',
      cardName: '이영희',
    },
    {
      id: '3',
      title: '방명록 작성',
      message: '박준영님이 방명록을 남겼습니다. 확인해보세요!',
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1일 전
      isRead: true,
      type: 'guestbook_added',
      cardId: '3',
      cardName: '박준영',
    },
  ] : [];

  const [notifications, setNotifications] = useState<Notification[]>(initial ?? dummyNotifications);
  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  const markAsRead = (id: string): void => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const refresh = async (): Promise<void> => {
    if (!opts?.isLoggedIn || !opts?.accessToken) return;
    const list = await fetchNotifications(opts.accessToken);
    setNotifications(list);
  };

  const markAllAsRead = async (): Promise<void> => {
    if (opts?.accessToken) {
      await markAllNotificationsRead(opts.accessToken);
    }
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteAll = async (): Promise<void> => {
    if (opts?.accessToken) {
      await deleteAllNotifications(opts.accessToken);
    }
    setNotifications([]);
  };

  useEffect(() => {
    refresh().catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opts?.isLoggedIn, opts?.accessToken]);

  return { notifications, setNotifications, unreadCount, markAsRead, markAllAsRead, deleteAll, refresh };
}
