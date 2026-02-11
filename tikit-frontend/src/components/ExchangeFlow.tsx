// 기본 React 및 React Native 컴포넌트/훅 임포트
import * as Location from 'expo-location';
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { UserInfo } from '@/hooks/legacy/useAuth';

// 스타일 및 UI 컴포넌트 임포트
import { appStyles } from '@/styles/components/app.styles';
import { exchangeFlowStyles as eStyles } from '@/styles/components/exchange/exchangeFlow.styles';

import { ExchangeCard } from '@/screens/exchange/ExchangeCard';
import { NFCExchange } from '@/screens/exchange/NFCExchange';
import { SuccessAnimation } from '@/components/exchange/SuccessAnimation';
import { ExchangeComplete } from '@/screens/exchange/ExchangeComplete';
import { SidebarMenu } from '@/components/layout/SidebarMenu';
import { AccessPassCard } from '@/components/BusinessCard/AccessPassCard';
import { AccessApproved } from '@/components/BusinessCard/AccessApproved'; // 성공 화면 임포트
import { AccessPassTagging } from '@/components/BusinessCard/AccessPassTagging'; // 태깅 화면 임포트

import { createExchangeSession } from '@/services/exchange';
import { getPassDetail } from '@/services/pass';
import { fetchWalletCardDetail } from '@/services/wallet';
import { isSuccess } from '@/utils/http';
import { useStompMessaging } from '@/hooks/legacy/useStompMessaging';
import { useFCMMessaging } from '@/hooks/legacy/useFCMMessaging';
import { useFCMReady } from '@/hooks/legacy/useFCMReady';
import { useBiometric } from '@/hooks/legacy/useBiometric'; // 생체 인증 훅 임포트

// 수정중 (NFC 교환 관련 타입)
import { MyCardSummary } from '@/types/mycard'
import { PassDetailResponse } from '@/types/pass';
import { UserMeResponse } from '@/types/user'

export type ViewType = 'exchange' | 'contacts' | 'chat' | 'biometric' | 'mycards' | 'account' | 'notifications' | 'notices' | 'guide' | 'settings';

export interface ExchangeSession {
  status: 'idle' | 'ready' | 'success' | 'completed';
  matchedUser?: MyCardSummary | null;
}

type myExchangeCard = Pick<MyCardSummary, 'cardId'> & Pick<UserMeResponse, 'userId'>;

interface Props {
  myCards: Partial<MyCardSummary>[];
  myPasses: Partial<PassDetailResponse>[];
  onCreateCard?: () => void;
  onOpenScanner: (myCardId: number) => void;
  onNavigateNFCExchange: (myCardId: number) => void;
  onNewCardExchanged: (card: MyCardSummary) => void;
  setSelectedCard: (card: MyCardSummary | Partial<MyCardSummary>) => void;
  setCurrentView: (view: ViewType) => void;
  onSelectMyCard: (index: number) => void;
  myUserId?: number;
  userInfo?: UserInfo | null;
  accessToken?: string;
  onLogout?: () => Promise<boolean>;
  onRefreshMyCards?: () => void;
  activeTab?: 'card' | 'pass';
  onActiveCardIndexChange?: (index: number) => void;
  initialActiveIndex?: number;
}

const styles = appStyles;

export default function ExchangeFlow({
  myCards,
  myPasses,
  onCreateCard,
  onOpenScanner,
  onNavigateNFCExchange,
  onNewCardExchanged,
  setSelectedCard,
  setCurrentView,
  onSelectMyCard,
  myUserId,
  userInfo,
  accessToken,
  onLogout,
  onRefreshMyCards,
  activeTab = 'card',
  onActiveCardIndexChange,
  initialActiveIndex = 0,
}: Props): React.JSX.Element {

  const { fcmReady } = useFCMReady(!!accessToken, accessToken);
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const exchangeSessionRef = useRef<ExchangeSession>(exchangeSession);
  useEffect(() => {
    exchangeSessionRef.current = exchangeSession;
  }, [exchangeSession]);
  const [walletCards, setWalletCards] = useState<any[]>([]);
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(initialActiveIndex);
  const [activePassIndex, setActivePassIndex] = useState(0);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // HCE/Reader 모드 상태: reader모드로 시작 위로 스와이프시 reader->hce로 변경
  const [nfcMode, setNfcMode] = useState<'reader' | 'hce'>('reader');

  // 출입증 인증 성공 상태
  const [showAccessSuccess, setShowAccessSuccess] = useState(false);
  // 출입증 태깅 UI 표시 상태
  const [showAccessTagging, setShowAccessTagging] = useState(false);
  // 생체 인증 훅
  const { authenticate } = useBiometric();

  const wait = (ms: number) => new Promise(r => setTimeout(r, ms));
  // STOMP 연결 상태 모니터링 및 실시간 알림 수신
  const { isConnected: isStompConnected } = useStompMessaging(
    () => { }, // setCards 더미 함수 (여기선 전체 목록 갱신 불필요)
    {
      isLoggedIn: !!accessToken,
      accessToken: accessToken,
      onNotificationReceived: async (notification) => {
        // [중요] 대기자(HCE) 모드일 때, 교환 성공 알림을 받으면 성공 처리
        
        if (exchangeSessionRef.current.status === 'ready' &&
           (notification.type === 'CARD_EXCHANGED' || notification.type === 'CARD_UPDATED')) {
          
          console.log('[ExchangeFlow] 📩 교환 성공 알림 수신:', notification);
          
          let targetCardId: number | null = null;

          if (notification.cardId) {
            const direct = Number(notification.cardId);
            if (!Number.isNaN(direct)) targetCardId = direct;
          }

          if (!targetCardId && notification.targetId) {
            const direct = Number(notification.targetId);
            if (!Number.isNaN(direct)) targetCardId = direct;
          }

          if (notification.relatedUrl) {
            const match = notification.relatedUrl.match(/EXCHANGE:(\d+)/i);
            if (match && match[1]) {
              targetCardId = parseInt(match[1], 10);
            }
          }

          if (targetCardId) {
            console.log(`[ExchangeFlow] 🆔 교환된 카드 ID 추출 성공: ${targetCardId} -상세 조회 시도`);
            
            // [FIX] DB 트랜잭션 딜레이 고려하여 재시도 로직 추가
            let retryCount = 0;
            const maxRetries = 3;
            
            while (retryCount < maxRetries) {
                try {
                    const cardDetailResponse = await fetchWalletCardDetail(accessToken!, targetCardId);
                    if (isSuccess(cardDetailResponse)) {
                        console.log('[ExchangeFlow] 🎉 명함 상세 정보 조회 성공 -> 애니메이션 시작');
                        setExchangeSession({
                        status: 'success',
                        matchedUser: cardDetailResponse.data as any
                        });
                        return; // 성공 시 종료
                    } else {
                        console.warn(`[ExchangeFlow] ⚠️ 명함 상세 조회 실패 (${retryCount + 1}/${maxRetries}):`, cardDetailResponse.message);
                    }
                } catch (error) {
                    console.error(`[ExchangeFlow] ❌ 명함 상세 조회 중 오류 (${retryCount + 1}/${maxRetries}):`, error);
                }
                
                retryCount++;
                if (retryCount < maxRetries) {
                    await wait(800); // 800ms 대기 후 재시도
                }
            }
            console.error('[ExchangeFlow] ❌ 최대 재시도 횟수 초과. 조회 실패.');
          } else {
            console.warn('[ExchangeFlow] ⚠️ 알림에서 카드 ID를 추출할 수 없습니다:', notification);
          }
        }
      }
    }
  );

  // FCM fallback (HCE notification loss)
  useFCMMessaging(walletCards, setWalletCards, {
    isLoggedIn: !!accessToken,
    accessToken: accessToken,
    onCardReceived: (card: any) => {
      if (exchangeSessionRef.current.status !== 'ready') return;
      console.log('[ExchangeFlow] FCM exchange message received -> start animation');
      setExchangeSession({
        status: 'success',
        matchedUser: card as any,
      });
    },
  });

  // [BugFix] myCards가 비어있을 때 무한 재조회를 유발하는 코드를 제거함.
  // 데이터 로딩은 useMyCards 훅에서 담당해야 함.
  /*
  useEffect(() => {
    if (accessToken && (!myCards || myCards.length === 0)) {
      onRefreshMyCards?.();
    }
  }, [accessToken, myCards, onRefreshMyCards]);
  */

  const deriveMyToken = (card: Partial<MyCardSummary> | undefined): string => {
    // Format: "userId:cardId" for NFC exchange(NFC 태깅을 했을때 HCE쪽 교환 토큰)
    const cardId = card?.cardId ?? null;
    const userId = myUserId ?? null;
    console.log('[ExchangeFlow] deriveMyToken - myUserId:', userId, 'cardId:', cardId);
    if (userId == null || cardId == null) {
      return '';
    }

    const token = `${userId}:${cardId}`;
    return token;
  };

  const handleSwipeUp = async (): Promise<void> => {
    if (!myCards.length) {
      console.warn('[ExchangeFlow] ⚠️ 내 명함이 없습니다');
      return;
    }

    // Debug: Show myUserId and cardId before starting NFC
    const currentCard = myCards[activeMyCardIndex];
    const cardId = currentCard?.cardId;
    console.log('[ExchangeFlow] NFC 교환 시작 - myUserId:', myUserId, 'cardId:', cardId, 'accessToken:', accessToken ? '있음' : 'NULL');
    setExchangeSession({ status: 'ready' });
    console.log('[Exchange] NFC 교환 시작');
  };

  const handlePeerToken = async (peerToken: string): Promise<void> => {
    console.log('[Exchange] Peer token received:', peerToken);

    // --- DEV ONLY: Simulation Bypass ---
    if (peerToken === '999:100') {
      console.log('[Exchange] 🧪 시뮬레이션 토큰 감지! 백엔드 통신 생략하고 성공 처리합니다.');

      // 약간의 딜레이로 리얼함 추가
      await wait(1000);

      setExchangeSession({
        status: 'success',
        matchedUser: {
          cardId: 99999, // Dummy ID
          userId: 999,
          nickname: '테스트 계정',
          organization: 'SSAFY',
          position: '교육생',
          cardEmail: 'simulation@ssafy.com',
          cardType: 'blue',
          introduction: '이것은 시뮬레이션된 명함입니다. 실제 데이터가 아닙니다.'
        } as any
      });
      return;
    }
    // -----------------------------------

    try {
      // peerToken 파싱: "userId:cardId" 형식
      const [peerId, peerCardId] = peerToken.split(':');
      const myCardId = myCards[activeMyCardIndex]?.cardId;
      if (!peerId || !peerCardId || !myCardId) {
        throw new Error(`토큰 파싱 실패: peerId=${peerId}, peerCardId=${peerCardId}, myCardId=${myCardId}`);
      }

      console.log('[Exchange] 파싱 결과 - peerId:', peerId, 'peerCardId:', peerCardId, 'myCardId:', myCardId);

      if (!peerCardId || !accessToken || !myCardId) {
        throw new Error(`상대방 명함 정보가 부족합니다.`);
      }

      console.log('[Exchange] Parsed peer info - userId:', peerId, 'cardId:', peerCardId);

      // 1-1) 위치 정보 수집 (AI 인덱싱용)
      let locationData = {
        lat: undefined as number | undefined,
        lng: undefined as number | undefined,
        placeAddr: undefined as string | undefined,
        placeName: undefined as string | undefined,
      };

      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          // 정확도 Balanced: 빠르고 배터리 소모 적음
          const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          locationData.lat = location.coords.latitude;
          locationData.lng = location.coords.longitude;

          // 좌표 -> 주소 변환 (Reverse Geocoding)
          const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude
          });

          if (reverseGeocode.length > 0) {
            const addr = reverseGeocode[0];
            // 주소 포맷팅: 시/도 + 시/군/구 + 도로명/동
            const parts = [addr.region, addr.city, addr.street || addr.district, addr.name]
              .filter(part => part && part !== 'null');
            const fullAddr = [...new Set(parts)].join(' '); // 중복 제거 후 조합
            locationData.placeAddr = fullAddr;
            locationData.placeName = (addr.name || addr.street) ?? undefined;
            console.log('[Exchange] 위치 수집 성공:', locationData);
          }
        } else {
          console.log('[Exchange] 위치 권한 거부됨');
        }
      } catch (err) {
        console.warn('[Exchange] 위치 정보 수집 실패 (건너뜀):', err);
      }

      // 1-2) 교환 세션 생성 요청 (위치 정보 포함)
      console.log('[Exchange] 교환 세션 생성 중...');
      const sessionResponse = await createExchangeSession(accessToken, {
        partnerUserId: Number(peerId),
        myCardId: Number(myCardId),
        partnerCardId: Number(peerCardId),
        ...locationData
      });

      if (!isSuccess(sessionResponse)) {
        console.error('[Exchange] ⚠️ 교환 세션 생성 실패:', sessionResponse.message);
        throw new Error(sessionResponse.message);
      }

      console.log('[Exchange] ✅ 교환 세션 완료:', sessionResponse.data);

      // 2) 상대방 명함 상세 조회
      const cardDetailResponse = await fetchWalletCardDetail(accessToken, Number(peerCardId));
      if (!isSuccess(cardDetailResponse)) {
        console.error('[Exchange] ⚠️ 명함 상세 조회 실패:', cardDetailResponse.message);
        throw new Error(cardDetailResponse.message);
      }

      console.log('[Exchange] ✅ 명함 조회 완료:', cardDetailResponse.data);

      // 성공 애니메이션 표시
      console.log('[Exchange] 🎉 교환 성공! 애니메이션 시작 (status -> success)');
      setExchangeSession({
        status: 'success',
        matchedUser: cardDetailResponse.data as any // WalletCardDetailResponse → MyCardSummary 호환
      });

    } catch (error) {
      console.error('[Exchange] peerToken 처리 실패:', error);
      console.warn('[Exchange] 💥 NFC 데이터 처리 오류:', error instanceof Error ? error.message : '알 수 없는 오류');
      setExchangeSession({ status: 'idle' });
    }
  };

  const handleSuccessAnimationComplete = (): void => {
    if (exchangeSession.matchedUser) {
      const newCard = exchangeSession.matchedUser;
      onNewCardExchanged(newCard);
      setExchangeSession({ status: 'completed', matchedUser: newCard });
    }
  };


  const handleExchangeComplete = (): void => {
    setExchangeSession({ status: 'idle' });
    setCurrentView('contacts');
    if (exchangeSession.matchedUser) {
      setSelectedCard(exchangeSession.matchedUser);
    }
  };

  const handleCancelExchange = (): void => {
    setExchangeSession({ status: 'idle' });
  };

  const getPrimaryColor = (designType?: string) => {
    switch (designType) {
      case 'blue': return '#6366F1';
      case 'green': return '#10B981';
      case 'red': return '#EF4444';
      case 'brown': return '#92400E';
      case 'purple': return '#7C3AED';
      case 'graphite': return '#A1A1AA';
      default: return '#A1A1AA'; // Default to Graphite as requested
    }
  };
  const primaryColor = getPrimaryColor(myCards[activeMyCardIndex]?.cardType);

  const myToken = deriveMyToken(myCards[activeMyCardIndex]);
  const getActivePass = () => {
    if (!myPasses || myPasses.length === 0) return null;
    return myPasses[activePassIndex] ?? myPasses[0];
  };
  const preparePassToken = async (): Promise<string | null> => {
    if (!accessToken) return null;
    const pass = getActivePass();
    if (!pass) return null;
    const passId = (pass as any).passId ?? (pass as any).id;
    if (!passId) {
      return pass.nfcUuid ?? null;
    }
    const detail = await getPassDetail(accessToken, Number(passId));
    if (!isSuccess(detail)) {
      console.error('[ExchangeFlow] getPassDetail failed:', detail.message, detail);
      return null;
    }
    return detail.data?.nfcUuid ?? null;
  };
  return (
    <View style={{ flex: 1, backgroundColor: '#000000' }}>
      <StatusBar barStyle="light-content" backgroundColor="#000000" />

      <View style={eStyles.content}>
        {activeTab === 'card' ? (
          <ExchangeCard
            initialIndex={activeMyCardIndex}
            cards={myCards}
            onCreateCard={onCreateCard}
            onSwipeUp={async () => {
              console.log('[ExchangeFlow] 🔼 스와이프 감지! isStompConnected:', isStompConnected, 'fcmReady:', fcmReady);
              setNfcMode('hce');
              setExchangeSession({ status: 'ready' });
              if (!isStompConnected && !fcmReady) {
                console.warn('[ExchangeFlow] ⚠️ 서버 연결 대기 중 - STOMP/FCM 모두 미연결');
                console.log('[ExchangeFlow] ⏳ 연결 대기 중... 800ms 대기');
                await wait(800);
              } else {
                console.log('[ExchangeFlow] ✅ NFC 교환 시작!');
              }
            }}
            isReady={isStompConnected || fcmReady}
            onCardClick={(index) => onSelectMyCard(index)}
            onCardChange={(index) => {
              setActiveMyCardIndex(index);
              onActiveCardIndexChange?.(index);
            }}
          />
        ) : (
          <AccessPassCard
            cards={myCards}
            passes={myPasses}
            onCreateCard={onCreateCard}
            onSwipeUp={async () => {
              console.log('[ExchangeFlow] 출입증 스와이프 감지 -> 생체 인증 요청');
              const success = await authenticate();
              if (success) {
                setShowAccessTagging(true);
              }
            }}
            isReady={false}
            onCardClick={(index) => onSelectMyCard(index)}
            onCardChange={(index) => setActivePassIndex(index)}
          />
        )}
      </View>

      <SidebarMenu
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onScanClick={() => {
          setIsSidebarOpen(false);
          onOpenScanner(myCards[activeMyCardIndex]?.cardId ?? 0);
        }}
        onAccountClick={() => setCurrentView('account')}
        onNoticesClick={() => setCurrentView('notices')}
        onGuideClick={() => setCurrentView('guide')}
        onSettingsClick={() => setCurrentView('settings')}
        onLogout={onLogout || (async () => false)}
        userName={userInfo?.nickname || userInfo?.name || '사용자'}
        userEmail={userInfo?.email || ''}
        profileImageUrl={userInfo?.profileImageUrl}
      />

      {exchangeSession.status === 'ready' && nfcMode === 'hce' && (
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.9)' }}>
          <View style={{ padding: 12, backgroundColor: '#f5f5f5', borderBottomWidth: 1, borderBottomColor: '#ddd' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: '#333' }}>🔌 STOMP 연결 상태</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: isStompConnected ? '#4CAF50' : '#FF9800',
                    marginRight: 6,
                  }}
                />
                <Text style={{ fontSize: 12, color: isStompConnected ? '#4CAF50' : '#FF9800', fontWeight: '500' }}>
                  {isStompConnected ? '연결됨' : '대기 중'}
                </Text>
              </View>
            </View>
          </View>
          {!myToken ? (
            <Text style={{ padding: 16, color: 'red' }}>오류: 내 토큰이 준비되지 않았습니다.(userId/cardId 확인 필요)</Text>
          ) : (
            <NFCExchange
              visible={true}
              myToken={myToken}
              onPeerToken={handlePeerToken}
              onCancel={() => {
                setNfcMode('reader');
                handleCancelExchange();
              }}
            />
          )}
        </View>
      )}

      {exchangeSession.status === 'success' && (
        <SuccessAnimation onComplete={handleSuccessAnimationComplete} />
      )}

      {exchangeSession.status === 'completed' && (
        <ExchangeComplete
          card={exchangeSession.matchedUser || null}
          onClose={handleExchangeComplete}
          onContinueExchange={handleCancelExchange}
        />
      )}

      {/* 출입 인증 태깅 모달 */}
      <AccessPassTagging
        visible={showAccessTagging}
        themeColor={primaryColor}
        onCancel={() => setShowAccessTagging(false)}
        onSuccess={() => {
          setShowAccessTagging(false);
          // 약간의 딜레이 후 성공 화면 표시
          setTimeout(() => {
            setShowAccessSuccess(true);
          }, 300);
        }}
        preparePassToken={preparePassToken}
      />

      {/* 출입 인증 성공 화면 오버레이 */}
      {showAccessSuccess && (
        <AccessApproved
          onClose={() => setShowAccessSuccess(false)}
          themeColor={primaryColor}
        />
      )}
    </View>
  );
}
