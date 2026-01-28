import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { BusinessCard } from '@/types/index';
import { fetchMyCards } from '@/api/myCards';
import { API_BASE_URL } from '@/config/api';

interface UseStompMessagingOptions {
  isLoggedIn?: boolean;
  accessToken?: string | null;
  onNotificationReceived?: (notification: any) => void;
}

export function useStompMessaging(
  setCards: (cards: BusinessCard[]) => void,
  options?: UseStompMessagingOptions
) {
  const stompClientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!options?.isLoggedIn || !options?.accessToken) {
      // 로그아웃 시 연결 해제
      if (stompClientRef.current?.active) {
        console.log('[STOMP] 로그아웃 - 연결 해제');
        stompClientRef.current.deactivate();
        stompClientRef.current = null;
      }
      return;
    }

    // STOMP 엔드포인트 설정 (백엔드 스펙 기준)
    // /ws-stomp 엔드포인트 (SockJS 지원)
    const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws-stomp';
    console.log('[STOMP] 연결 시작 - URL:', wsUrl);

    // STOMP 클라이언트 생성
    const stompClient = new Client({
      brokerURL: wsUrl,
      // User destination prefix: /user
      // 구독 경로: /user/queue/notifications
      connectHeaders: {
        login: options.accessToken,
        passcode: options.accessToken,
      },
      onConnect: () => {
        console.log('[STOMP] ✅ 연결 성공');

        // /user/queue/notifications 구독 (알림)
        stompClient.subscribe('/user/queue/notifications', (message) => {
          try {
            const notificationData = JSON.parse(message.body);
            console.log('[STOMP] 📨 알림 수신:', notificationData);

            // 알림 콜백
            if (options.onNotificationReceived) {
              options.onNotificationReceived(notificationData);
            }

            // 타입별 처리: CARD_UPDATED 시 wallet sync
            if (notificationData.type === 'CARD_UPDATED') {
              console.log('[STOMP] CARD_UPDATED - wallet sync 호출');
              syncWalletCards();
            }
          } catch (error) {
            console.error('[STOMP] 알림 파싱 오류:', error);
          }
        });

        // /user/queue/card-updates 구독 (카드 업데이트)
        stompClient.subscribe('/user/queue/card-updates', (message) => {
          try {
            const updateData = JSON.parse(message.body);
            console.log('[STOMP] 🔄 카드 업데이트:', updateData);
            syncWalletCards();
          } catch (error) {
            console.error('[STOMP] 카드 업데이트 파싱 오류:', error);
          }
        });
      },

      onStompError: (frame) => {
        console.error('[STOMP] ❌ STOMP 오류:', frame.headers['message'], frame.body);
      },

      onWebSocketError: (event) => {
        console.error('[STOMP] ❌ WebSocket 오류:', event);
      },

      onDisconnect: () => {
        console.log('[STOMP] 🔌 연결 해제');
      },

      // 자동 재연결 설정
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    // Wallet sync 함수 - 최신 명함 목록 조회
    const syncWalletCards = async () => {
      try {
        if (options.accessToken) {
          console.log('[STOMP] 🔄 Wallet sync 시작');
          const freshCards = await fetchMyCards(options.accessToken);
          setCards(freshCards);
          console.log('[STOMP] ✅ Wallet sync 완료:', freshCards.length, '개');
        }
      } catch (error) {
        console.error('[STOMP] ❌ Wallet sync 실패:', error);
      }
    };

    // 연결 활성화
    try {
      stompClient.activate();
      stompClientRef.current = stompClient;
      console.log('[STOMP] 클라이언트 활성화');
    } catch (error) {
      console.error('[STOMP] ❌ 클라이언트 활성화 실패:', error);
    }

    // 정리 함수
    return () => {
      if (stompClientRef.current?.active) {
        console.log('[STOMP] 정리 - 연결 해제');
        stompClientRef.current.deactivate().catch(() => {});
      }
    };
  }, [options?.isLoggedIn, options?.accessToken, setCards, options]);

  return {
    isConnected: stompClientRef.current?.active ?? false,
    stompClient: stompClientRef.current,
  };
}
