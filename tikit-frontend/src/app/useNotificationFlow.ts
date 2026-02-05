import { useCallback, useRef } from 'react';
import { useNotifications } from '@/hooks/legacy/useNotifications';
import { useFCMMessaging } from '@/hooks/legacy/useFCMMessaging';
import { useStompMessaging } from '@/hooks/legacy/useStompMessaging';
import { useFcmRegistration } from '@/app/useFcmRegistration';

export type UseNotificationFlowParams = {
  isLoggedIn: boolean;
  accessToken: string | null;
  walletCards: any[];
  setWalletCards: (cards: any[] | ((prev: any[]) => any[])) => void;
  onCardReceived: (card: any) => void;
  registerFCMToken: (fcmToken: string, platform: 'ANDROID' | 'IOS', deviceUuid: string) => Promise<any> | void;
  onPassRefresh?: () => void;
};

export const useNotificationFlow = ({
  isLoggedIn,
  accessToken,
  walletCards,
  setWalletCards,
  onCardReceived,
  registerFCMToken,
  onPassRefresh,
}: UseNotificationFlowParams) => {
  // 중복 알림 제거를 위한 최근 처리 알림 추적
  const lastProcessedNotificationRef = useRef<{
    type: string;
    cardId?: number;
    timestamp: number;
  } | null>(null);

  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll, refresh } = useNotifications(undefined, { isLoggedIn, accessToken });

  // 중복 알림 확인 함수
  const isDuplicate = useCallback((type: string, cardId?: number): boolean => {
    if (!lastProcessedNotificationRef.current) return false;

    const now = Date.now();
    const timeDiff = now - lastProcessedNotificationRef.current.timestamp;
    const same =
      lastProcessedNotificationRef.current.type === type &&
      lastProcessedNotificationRef.current.cardId === cardId;

    // 1초 이내에 같은 타입의 같은 카드 알림이 들어오면 중복으로 간주
    return same && timeDiff < 1000;
  }, []);

  // 알림 처리 기록
  const recordNotification = useCallback((type: string, cardId?: number): void => {
    lastProcessedNotificationRef.current = {
      type,
      cardId,
      timestamp: Date.now(),
    };
    console.log('[App] 알림 처리 기록:', { type, cardId, timestamp: Date.now() });
  }, []);

  // FCM 메시지 리스너 - 명함 교환 알림 자동 처리
  useFCMMessaging(walletCards, setWalletCards, {
    isLoggedIn,
    accessToken,
    isDuplicate,
    recordNotification,
    onCardReceived,
    onPassRefresh,
  });

  useFcmRegistration({
    isLoggedIn,
    accessToken,
    registerFCMToken,
  });

  // STOMP 메시지 리스너 - WS 실시간 알림 처리 + wallet sync
  useStompMessaging(setWalletCards, {
    isLoggedIn,
    accessToken,
    isDuplicate,
    recordNotification,
    onNotificationReceived: (notification) => {
      console.log(
        `[알림] ${notification.type}`,
        `${notification.title || ''}\n${notification.message || ''}\n관련: ${notification.relatedUrl || ''}`.trim()
      );

      if (notification?.type === 'PASS_ISSUED' || notification?.type === 'PASS_REVOKED' || notification?.type === 'SECURITY_ALERT') {
        onPassRefresh?.();
      }
    },
    onPassRefresh,
  });

  return {
    notifications: notifications || [],
    markAsRead,
    markAllAsRead,
    unreadCount: unreadCount || 0,
    deleteAll,
    refresh,
  };
};
