import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { BusinessCard } from '@/types/index';
import { fetchWalletCards } from '@/api/wallet';

interface UseFCMMessagingOptions {
  isLoggedIn?: boolean;
  accessToken?: string | null;
  onCardReceived?: (card: BusinessCard) => void;
<<<<<<< HEAD
  onScanCompleted?: (cardData: Partial<BusinessCard>) => void;
=======
  isDuplicate?: (type: string, cardId?: number) => boolean;
  recordNotification?: (type: string, cardId?: number) => void;
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
}

export function useFCMMessaging(
  cards: BusinessCard[],
  setCards: (cards: BusinessCard[]) => void,
  options?: UseFCMMessagingOptions
) {
  /**
   * 서버에서 최신 명함 목록 가져오기
   */
  const refreshWalletFromServer = async () => {
    if (!options?.accessToken) return;
    
    try {
      console.log('[FCM] 📥 서버에서 최신 명함 목록 동기화 중...');
      const latestCards = await fetchWalletCards(options.accessToken);
      setCards(latestCards);
      console.log('[FCM] ✅ 명함 목록 동기화 완료:', latestCards.length, '개');
    } catch (err) {
      console.error('[FCM] ❌ 명함 동기화 실패:', err);
    }
  };

  useEffect(() => {
    if (!options?.isLoggedIn || !options?.accessToken) return;

    // helper: validate incoming designType against allowed values
    const ALLOWED_DESIGNS = ['blue', 'purple', 'green', 'orange', 'pink', 'red'] as const;
    type DesignType = typeof ALLOWED_DESIGNS[number];
    const toDesignType = (v: any): DesignType | undefined => {
      const s = String(v ?? '');
      return (ALLOWED_DESIGNS as readonly string[]).includes(s) ? (s as DesignType) : undefined;
    };

    // 1. 포그라운드 메시지 처리 (앱이 열려있을 때)
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('[FCM] 포그라운드 메시지 수신:', remoteMessage);

<<<<<<< HEAD
      const data = remoteMessage.data || {} as Record<string, any>;

      // 명함 스캔 완료 알림 처리
      if (data.type === 'SCAN_COMPLETED') {
        console.log('[FCM] 명함 스캔 완료:', data);
        
        const scannedCardData: Partial<BusinessCard> = {
          name: String(data.name || ''),
          company: String(data.company || ''),
          position: String(data.position || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          designType: toDesignType(data.designType),
        };

        if (options.onScanCompleted) {
          options.onScanCompleted(scannedCardData);
        }
        console.log('[FCM] ✅ 스캔 완료 처리:', scannedCardData);
      }

      // 명함 교환 알림 처리
      if (data.type === 'CARD_EXCHANGE') {
        // 서버에서 보낸 명함 데이터를 앱 카드 형식으로 변환
        const newCard: BusinessCard = {
          id: String(data.cardId || Date.now().toString()),
          name: String(data.partnerName || ''),
          company: String(data.company || ''),
          position: String(data.position || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          designType: toDesignType(data.designType),
          exchangedAt: new Date(),
          location: {
            lat: 37.5219,
            lng: 126.9245,
            address: '(교환 위치)',
          },
        } as BusinessCard;

        // cards 배열에 추가
        setCards([newCard, ...cards]);
        console.log('[FCM] ✅ 명함 자동 추가:', newCard);

        if (options.onCardReceived) {
          options.onCardReceived(newCard);
=======
      // 명함 교환 알림 처리
      if (remoteMessage.data?.type === 'CARD_EXCHANGE') {
        const cardId = remoteMessage.data.cardId ? Number(remoteMessage.data.cardId) : undefined;
        
        // 중복 확인
        if (options.isDuplicate?.('CARD_EXCHANGE', cardId)) {
          console.log('[FCM] ⏭️ 중복 알림 무시됨 (STOMP와 FCM 동시 수신)');
          return;
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
        }
        
        console.log('[FCM] 🎴 명함 교환 알림 - 서버에서 최신 데이터 가져오기');
        options.recordNotification?.('CARD_EXCHANGE', cardId);
        await refreshWalletFromServer();
      }
    });

    // 2. 백그라운드에서 알림 클릭 처리 (앱을 닫았을 때)
    const unsubscribeBackgroundClick = messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log('[FCM] 백그라운드 알림 클릭:', remoteMessage);

<<<<<<< HEAD
      const data = remoteMessage?.data || {} as Record<string, any>;

      // 명함 스캔 완료 알림 처리
      if (data.type === 'SCAN_COMPLETED') {
        console.log('[FCM] 명함 스캔 완료 (백그라운드):', data);
        
        const scannedCardData: Partial<BusinessCard> = {
          name: String(data.name || ''),
          company: String(data.company || ''),
          position: String(data.position || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          designType: toDesignType(data.designType),
        };

        if (options.onScanCompleted) {
          options.onScanCompleted(scannedCardData);
        }
        console.log('[FCM] ✅ 백그라운드 스캔 완료 처리:', scannedCardData);
      }

      if (data.type === 'CARD_EXCHANGE') {
        const newCard: BusinessCard = {
          id: String(data.cardId || Date.now().toString()),
          name: String(data.partnerName || ''),
          company: String(data.company || ''),
          position: String(data.position || ''),
          email: String(data.email || ''),
          phone: String(data.phone || ''),
          designType: toDesignType(data.designType),
          exchangedAt: new Date(),
          location: {
            lat: 37.5219,
            lng: 126.9245,
            address: '(교환 위치)',
          },
        } as BusinessCard;

        setCards([newCard, ...cards]);
        console.log('[FCM] ✅ 백그라운드에서 명함 추가:', newCard);
=======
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
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
      }
    });

    // 3. 초기화 때 알림 확인 (앱이 완전히 닫혔다가 알림으로 열릴 때)
    messaging()
      .getInitialNotification()
<<<<<<< HEAD
      .then(remoteMessage => {
        // 명함 스캔 완료 알림 처리
        const data = remoteMessage?.data || {} as Record<string, any>;

        if (data.type === 'SCAN_COMPLETED') {
          console.log('[FCM] 초기화 명함 스캔 완료:', remoteMessage);
          
          const scannedCardData: Partial<BusinessCard> = {
            name: String(data.name || ''),
            company: String(data.company || ''),
            position: String(data.position || ''),
            email: String(data.email || ''),
            phone: String(data.phone || ''),
            designType: toDesignType(data.designType),
          };

          if (options.onScanCompleted) {
            options.onScanCompleted(scannedCardData);
          }
          console.log('[FCM] ✅ 초기화 스캔 완료 처리:', scannedCardData);
        }

        if (data.type === 'CARD_EXCHANGE') {
          console.log('[FCM] 초기화 알림:', remoteMessage);

          const newCard: BusinessCard = {
            id: String(data.cardId || Date.now().toString()),
            name: String(data.partnerName || ''),
            company: String(data.company || ''),
            position: String(data.position || ''),
            email: String(data.email || ''),
            phone: String(data.phone || ''),
            designType: toDesignType(data.designType),
            exchangedAt: new Date(),
            location: {
              lat: 37.5219,
              lng: 126.9245,
              address: '(교환 위치)',
            },
          } as BusinessCard;

          setCards([newCard, ...cards]);
          console.log('[FCM] ✅ 초기화 시 명함 추가:', newCard);
=======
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
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
        }
      })
      .catch(error => console.error('[FCM] 초기화 알림 에러:', error));

    // 정리 함수
    return () => {
      unsubscribeForeground();
      unsubscribeBackgroundClick();
    };
  }, [options?.isLoggedIn, options?.accessToken, cards, setCards, options]);
}
