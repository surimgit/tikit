import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { fetchWalletCards } from '@/services/wallet';
import { isSuccess } from '@/utils/http';

interface UseFCMMessagingOptions {
  isLoggedIn?: boolean;
  accessToken?: string | null;
  onCardReceived?: (card: any) => void;
  isDuplicate?: (type: string, cardId?: number) => boolean;
  recordNotification?: (type: string, cardId?: number) => void;
}

export function useFCMMessaging(
  cards: any[],
  setCards: (cards: any[]) => void,
  options?: UseFCMMessagingOptions
) {
  /**
   * 서버에서 최신 명함 목록 가져오기
   */
  const refreshWalletFromServer = async () => {
    if (!options?.accessToken) return;
    
    try {
      console.log('[FCM] 📥 서버에서 최신 명함 목록 동기화 중...');
      const result = await fetchWalletCards(options.accessToken);
      
      if (isSuccess(result)) {
        setCards(result.data.cards);
        console.log('[FCM] ✅ 명함 목록 동기화 완료:', result.data.cards.length, '개');
      } else {
        console.error('[FCM] ❌ 명함 동기화 실패:', result.message);
      }
    } catch (err) {
      console.error('[FCM] ❌ 명함 동기화 실패:', err);
    }
  };

  useEffect(() => {
    if (!options?.isLoggedIn || !options?.accessToken) return;

    // 1. 포그라운드 메시지 처리 (앱이 열려있을 때)
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('[FCM] 포그라운드 메시지 수신:', remoteMessage);

      // 명함 교환 알림 처리
      if (remoteMessage.data?.type === 'CARD_EXCHANGE') {
        const cardId = remoteMessage.data.cardId ? Number(remoteMessage.data.cardId) : undefined;
        
        // 중복 확인
        if (options.isDuplicate?.('CARD_EXCHANGE', cardId)) {
          console.log('[FCM] ⏭️ 중복 알림 무시됨 (STOMP와 FCM 동시 수신)');
          return;
        }
        
        console.log('[FCM] 🎴 명함 교환 알림 - 서버에서 최신 데이터 가져오기');
        options.recordNotification?.('CARD_EXCHANGE', cardId);
        await refreshWalletFromServer();
      }
    });

    // 2. 백그라운드에서 알림 클릭 처리 (앱을 닫았을 때)
    const unsubscribeBackgroundClick = messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log('[FCM] 백그라운드 알림 클릭:', remoteMessage);

      if (remoteMessage?.data?.type === 'CARD_EXCHANGE') {
        const cardId = remoteMessage.data.cardId ? Number(remoteMessage.data.cardId) : undefined;
        
        // 중복 확인
        if (options.isDuplicate?.('CARD_EXCHANGE', cardId)) {
          console.log('[FCM] ⏭️ 중복 알림 무시됨');
          return;
        }
        
        console.log('[FCM] 🎴 명함 교환 알림 - 서버에서 최신 데이터 가져오기');
        options.recordNotification?.('CARD_EXCHANGE', cardId);
        await refreshWalletFromServer();
      }
    });

    // 3. 초기화 때 알림 확인 (앱이 완전히 닫혔다가 알림으로 열릴 때)
    messaging()
      .getInitialNotification()
      .then(async remoteMessage => {
        if (remoteMessage?.data?.type === 'CARD_EXCHANGE') {
          const cardId = remoteMessage.data.cardId ? Number(remoteMessage.data.cardId) : undefined;
          
          // 중복 확인
          if (options.isDuplicate?.('CARD_EXCHANGE', cardId)) {
            console.log('[FCM] ⏭️ 중복 알림 무시됨');
            return;
          }
          
          console.log('[FCM] 초기화 알림:', remoteMessage);
          console.log('[FCM] 🎴 명함 교환 알림 - 서버에서 최신 데이터 가져오기');
          options.recordNotification?.('CARD_EXCHANGE', cardId);
          await refreshWalletFromServer();
        }
      })
      .catch(error => console.error('[FCM] 초기화 알림 에러:', error));

    // 정리 함수
    return () => {
      unsubscribeForeground();
      unsubscribeBackgroundClick();
    };
  }, [options?.isLoggedIn, options?.accessToken, cards, setCards]);
}
