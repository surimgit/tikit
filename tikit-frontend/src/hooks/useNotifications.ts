import { useMemo, useState } from 'react';
import { Notification } from '@/types';

export type UseNotificationsReturn = {
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
};

export function useNotifications(initial?: Notification[]): UseNotificationsReturn {
  const [notifications, setNotifications] = useState<Notification[]>(initial ?? []);
  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);

  const markAsRead = (id: string): void => {
    setNotifications(prev => prev.map(n => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const markAllAsRead = (): void => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  return { notifications, setNotifications, unreadCount, markAsRead, markAllAsRead };
}
