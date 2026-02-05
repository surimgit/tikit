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
  onPassRefresh?: () => void;
}

export function useFCMMessaging(
  cards: any[],
  setCards: (cards: any[]) => void,
  options?: UseFCMMessagingOptions
) {
  /**
   * 서버에서 최신 명함 목록 가져오기
   */
  const refreshWalletFromServer = async (): Promise<any[] | null> => {
    if (!options?.accessToken) {
      console.warn('[FCM] ⚠️ 접근 토큰 없음, 동기화 불가');
      return null;
    }

    try {
      console.log('[FCM] 📥 서버에서 최신 명함 목록 동기화 중... (토큰:', options.accessToken.substring(0, 20) + '...' + ')');
      const result = await fetchWalletCards(options.accessToken);

      if (isSuccess(result)) {
        const newCards = result.data.cards;
        console.log('[FCM] ✅ 명함 목록 동기화 완료:');
        console.log(`    - 받은 카드 개수: ${newCards?.length ?? 0}`);
        if (newCards && newCards.length > 0) {
          console.log(`    - 카드 ID: ${newCards.map((c: any) => c?.cardId ?? c?.id).join(', ')}`);
          console.log(`    - 카드 전체 정보:\n${JSON.stringify(newCards, null, 2)}`);
        } else {
          console.warn('[FCM] ⚠️ 카드 목록이 비어있습니다! DB와 Backend 로그를 확인하세요.');
        }
        setCards(newCards);
        return newCards;
      } else {
        console.error('[FCM] ❌ 명함 동기화 실패:', result.message);
        console.error(`    - 에러 코드: ${result.code}`);
        console.error(`    - 전체 응답:`, result);
        return null;
      }
    } catch (err) {
      console.error('[FCM] ❌ 명함 동기화 중 예외:', err);
      if (err instanceof Error) {
        console.error(`    - 메시지: ${err.message}`);
        console.error(`    - 스택: ${err.stack?.substring(0, 200)}`);
      }
      return null;
    }
  };

  useEffect(() => {
    if (!options?.isLoggedIn || !options?.accessToken) return;

    const parseCardIdFromData = (data: any): number | undefined => {
      if (data?.cardId) {
        const direct = Number(data.cardId);
        if (!Number.isNaN(direct)) return direct;
      }

      const relatedUrl = data?.relatedUrl;
      if (typeof relatedUrl === 'string') {
        const match = relatedUrl.match(/EXCHANGE:(\d+)/i);
        if (match?.[1]) return Number(match[1]);
      }

      return undefined;
    };

    const parsePassIdFromData = (data: any): number | undefined => {
      if (data?.passId) {
        const direct = Number(data.passId);
        if (!Number.isNaN(direct)) return direct;
      }

      const relatedUrl = data?.relatedUrl;
      if (typeof relatedUrl === 'string') {
        const match = relatedUrl.match(/PASS:(\d+)/i);
        if (match?.[1]) return Number(match[1]);
      }

      return undefined;
    };

    const handleExchangeNotification = async (
      remoteMessage: any,
      source: 'foreground' | 'background' | 'initial'
    ) => {
      const dataType = remoteMessage?.data?.type;
      const title = remoteMessage?.notification?.title ?? '';
      const body = remoteMessage?.notification?.body ?? '';
      const isExchangeLike =
        dataType === 'CARD_EXCHANGED' ||
        dataType === 'CARD_UPDATED' ||
        /명함\s*교환/.test(`${title} ${body}`);

      if (!isExchangeLike) return;

      const cardId = parseCardIdFromData(remoteMessage?.data);
      const actualType = dataType ?? 'CARD_EXCHANGED_FALLBACK';

      console.log(`[FCM] 교환/업데이트 알림 (${source}) 데이터:`, {
        type: actualType,
        cardId,
        title,
        body,
        allData: remoteMessage?.data,
      });

      if (options.isDuplicate?.(actualType, cardId)) {
        console.log('[FCM] ⏭️ 중복 알림 무시됨 (STOMP와 FCM 동시 수신)');
        return;
      }

      console.log('[FCM] 🎴 명함 교환/업데이트 알림 - 현재 카드 상태:', {
        카드개수: cards?.length ?? 0,
        카드IDs: cards?.map((c: any) => c?.cardId ?? c?.id).join(', ') ?? 'N/A',
      });
      options.recordNotification?.(actualType, cardId);
      const refreshStart = Date.now();
      const updatedCards = await refreshWalletFromServer();
      console.log(`[FCM] ✅ 지갑 동기화 완료 (${Date.now() - refreshStart}ms 소요)`);

      if (updatedCards && cardId && options.onCardReceived) {
        const matched = updatedCards.find(
          (c: any) => c?.cardId === cardId || c?.id === cardId
        );
        if (matched) {
          console.log('[FCM] ✅ 교환된 카드 찾음, 화면으로 이동');
          options.onCardReceived(matched);
        } else {
          // 카드가 없으면 1초 후 재시도 (트랜잭션 commit 대기)
          console.warn('[FCM] ⚠️ 교환된 카드가 목록에 없음, 1초 후 재시도...');
          setTimeout(async () => {
            const retryCards = await refreshWalletFromServer();
            if (retryCards) {
              const retryMatched = retryCards.find(
                (c: any) => c?.cardId === cardId || c?.id === cardId
              );
              if (retryMatched) {
                console.log('[FCM] ✅ 재시도 성공, 교환된 카드 찾음');
                options.onCardReceived?.(retryMatched);
              } else {
                console.error('[FCM] ❌ 재시도 후에도 카드를 찾을 수 없음:', cardId);
              }
            }
          }, 1000);
        }
      }
    };

    const handlePassNotification = async (
      remoteMessage: any,
      source: 'foreground' | 'background' | 'initial'
    ) => {
      const dataType = remoteMessage?.data?.type;
      const title = remoteMessage?.notification?.title ?? '';
      const body = remoteMessage?.notification?.body ?? '';

      const isPassLike =
        dataType === 'PASS_ISSUED' ||
        dataType === 'PASS_REVOKED' ||
        dataType === 'SECURITY_ALERT' ||
        /출입증|보안/.test(`${title} ${body}`);

      if (!isPassLike) return;

      const passId = parsePassIdFromData(remoteMessage?.data);
      const actualType = dataType ?? 'PASS_NOTICE_FALLBACK';

      if (options.isDuplicate?.(actualType, passId)) {
        return;
      }

      options.recordNotification?.(actualType, passId);
      options.onPassRefresh?.();
    };

    // 1. 포그라운드 메시지 처리 (앱이 열려있을 때)
    const unsubscribeForeground = messaging().onMessage(async remoteMessage => {
      console.log('[FCM] 포그라운드 메시지 수신 (전체):\n', JSON.stringify(remoteMessage, null, 2));
      console.log('[FCM] 메시지 data 필드:\n', JSON.stringify(remoteMessage?.data, null, 2));
      await handleExchangeNotification(remoteMessage, 'foreground');
      await handlePassNotification(remoteMessage, 'foreground');
    });

    // 2. 백그라운드에서 알림 클릭 처리 (앱을 닫았을 때)
    const unsubscribeBackgroundClick = messaging().onNotificationOpenedApp(async remoteMessage => {
      console.log('[FCM] 백그라운드 알림 클릭 (전체):\n', JSON.stringify(remoteMessage, null, 2));
      console.log('[FCM] 메시지 data 필드:\n', JSON.stringify(remoteMessage?.data, null, 2));
      await handleExchangeNotification(remoteMessage, 'background');
      await handlePassNotification(remoteMessage, 'background');
    });

    // 3. 초기화 때 알림 확인 (앱이 완전히 닫혔다가 알림으로 열릴 때)
    messaging()
      .getInitialNotification()
      .then(async remoteMessage => {
        if (remoteMessage) {
          console.log('[FCM] 초기화 알림 (전체):\n', JSON.stringify(remoteMessage, null, 2));
          console.log('[FCM] 메시지 data 필드:\n', JSON.stringify(remoteMessage?.data, null, 2));
          await handleExchangeNotification(remoteMessage, 'initial');
          await handlePassNotification(remoteMessage, 'initial');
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
