import { useEffect, useMemo, useState } from 'react';
import { Notification } from '@/types/legacy';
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
  const [notifications, setNotifications] = useState<Notification[]>(initial ?? []);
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
