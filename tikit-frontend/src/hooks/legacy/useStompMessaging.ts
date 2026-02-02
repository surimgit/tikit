import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import { fetchWalletCards } from '@/services/wallet';
import { isSuccess } from '@/utils/http';
import { API_BASE_URL } from '@/config/api';


interface UseStompMessagingOptions {
    isLoggedIn?: boolean;
    accessToken?: string | null;
    myUserId?: number; // userId 기준으로 알림을 보내기 때문에 필요
    onNotificationReceived?: (notification: any) => void;
    isDuplicate?: (type: string, cardId?: number) => boolean;
    recordNotification?: (type: string, cardId?: number) => void;
    onChatListUpdate?: (updateDate: any) => void;
}

export function useStompMessaging(
  setCards: (cards: any[]) => void,
  options?: UseStompMessagingOptions
) {
  const [isConnected, setIsConnected] = useState(false);
  const stompClientRef = useRef<Client | null>(null);
  const lastTokenRef = useRef<string | null>(null);
export function useStompMessaging(setCards: (cards: BusinessCard[]) => void, options?: UseStompMessagingOptions) {
    const stompClientRef = useRef<Client | null>(null);

  useEffect(() => {
    const token = options?.accessToken ?? null;

    // 로그인 상태 아님 → 정리
    if (!options?.isLoggedIn || !token) {
      lastTokenRef.current = null;
      setIsConnected(false);
      // 로그아웃 시 연결 해제
      if (stompClientRef.current?.active) {
        stompClientRef.current.deactivate().catch(() => {});
      }
      stompClientRef.current = null;
      return;
    }

    // ✅ 같은 토큰이고 이미 active면 재생성하지 않음
    if (stompClientRef.current?.active && lastTokenRef.current === token) {
      return;
    }

    // ✅ 토큰이 바뀐 경우에만 기존 연결 정리 후 새 연결
    if (stompClientRef.current?.active) {
      stompClientRef.current.deactivate().catch(() => {});
      stompClientRef.current = null;
      setIsConnected(false);
    }
    lastTokenRef.current = token;

    // STOMP 엔드포인트 설정 (백엔드 스펙 기준)
    // /ws-stomp 엔드포인트 (SockJS 지원)
    const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws-stomp';
    console.log('[STOMP] 연결 시작 - URL:', wsUrl);

    // Wallet sync 함수 - 받은 명함 목록 최신화
    const syncWalletCards = async () => {
      try {
        if (!options.accessToken) return;
        console.log('[STOMP] 📥 Wallet 동기화 시작...');
        const result = await fetchWalletCards(options.accessToken);

        if (isSuccess(result)) {
          setCards(result.data.cards);
          console.log('[STOMP] ✅ Wallet 동기화 완료:', result.data.cards.length, '개');
        } else {
          console.error('[STOMP] ❌ Wallet 동기화 실패:', result.message);
        }
      } catch (error) {
        console.error('[STOMP] ❌ Wallet 동기화 실패:', error);
      }
    };

    // STOMP 클라이언트 생성
    const stompClient = new Client({
      brokerURL: wsUrl,
      // User destination prefix: /user
      // 구독 경로: /user/queue/notifications
      connectHeaders: { Authorization: `Bearer ${options.accessToken}` },

      onConnect: () => {
        // Alert.alert('[STOMP] 연결 성공');
        setIsConnected(true);
        console.log('[STOMP] ✅ 연결 성공');
        // STOMP 클라이언트 생성
        const stompClient = new Client({
            brokerURL: wsUrl,
            // User destination prefix: /user
            // 구독 경로: /user/queue/notifications
            connectHeaders: {
                Authorization: `Bearer ${options.accessToken}`,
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

                        // 타입별 처리: CARD_UPDATED 또는 CARD_EXCHANGE 시 wallet sync
                        if (notificationData.type === 'CARD_UPDATED' || notificationData.type === 'CARD_EXCHANGE') {
                            const cardId = notificationData.cardId ? Number(notificationData.cardId) : undefined;

                            // 중복 확인
                            if (options.isDuplicate?.(notificationData.type, cardId)) {
                                console.log('[STOMP] ⏭️ 중복 알림 무시됨 (FCM과 STOMP 동시 수신)');
                                return;
                            }

                            console.log('[STOMP] 카드 관련 알림 - wallet sync 호출');
                            options.recordNotification?.(notificationData.type, cardId);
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

                        const cardId = updateData.cardId ? Number(updateData.cardId) : undefined;
                        if (options.isDuplicate?.('CARD_UPDATED', cardId)) {
                            console.log('[STOMP] ⏭️ 중복 업데이트 무시됨');
                            return;
                        }

                        options.recordNotification?.('CARD_UPDATED', cardId);
                        syncWalletCards();
                    } catch (error) {
                        console.error('[STOMP] 카드 업데이트 파싱 오류:', error);
                    }
                });

                if (options.myUserId) {
                    const chatTopic = `/sub/account/${options.myUserId}`;
                    console.log(`[STOMP] 💬 채팅 알림 구독 시작: ${chatTopic}`);

                    stompClient.subscribe(chatTopic, (message) => {
                        try {
                            const payload = JSON.parse(message.body);

                            if (payload.unreadCountIncrement !== undefined) {
                                console.log('[STOMP] 🔔 채팅 목록 갱신 신호 수신');
                                if (options.onChatListUpdate) {
                                    options.onChatListUpdate(payload);
                                }
                            }
                        } catch (error) {
                            console.error('[STOMP] 채팅 알림 파싱 오류:', error);
                        }
                    });
                }
            },

      onStompError: (frame) => {
        console.error('[STOMP] ❌ STOMP 오류:', frame.headers['message'], frame.body);
        setIsConnected(false);
      },

      onWebSocketError: (event) => {
        console.error('[STOMP] ❌ WebSocket 오류:', event);
        setIsConnected(false);
      },

      onDisconnect: () => {
        console.log('[STOMP] 🔌 연결 해제');
        setIsConnected(false);
      },

      // 자동 재연결 설정
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });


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
      setIsConnected(false);
      if (stompClientRef.current?.active) {
        console.log('[STOMP] 정리 - 연결 해제');
        stompClientRef.current.deactivate().catch(() => {});
      }
    };
  }, [options?.isLoggedIn, options?.accessToken]);

  return {
    isConnected,
    stompClient: stompClientRef.current,
  };
}
