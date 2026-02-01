// 기본 React 및 React Native 컴포넌트/훅 임포트
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';

// 스타일 및 UI 컴포넌트 임포트
import { appStyles } from '@/styles/app.styles';

import { ExchangeCard } from '@/components/legacy/BusinessCard/ExchangeCard';
import { NFCExchange } from '@/components/legacy/NFCExchange';
import { SuccessAnimation } from '@/components/legacy/SuccessAnimation';
import { ExchangeComplete } from '@/components/legacy/ExchangeComplete';

import { createExchangeSession } from '@/api/exchange';
import { fetchWalletCards, fetchWalletCardDetail } from '@/api/wallet';
import { useStompMessaging } from '@/hooks/legacy/useStompMessaging';
import { useFCMMessaging } from '@/hooks/legacy/useFCMMessaging';
import { useFCMReady } from '@/hooks/legacy/useFCMReady';

// 수정중 (NFC 교환 관련 타입)
import { MyCardSummary } from '@/types/mycard'
import { UserMeResponse } from '@/types/user'
// lecacy types
import { BusinessCard, ViewType, ExchangeSession } from '@/types/legacy';


type myExchangeCard = Pick<MyCardSummary, 'cardId'> & Pick<UserMeResponse, 'userId'>;


interface Props {
  myCards: Partial<BusinessCard>[];
  onOpenScanner: () => void;
  onNewCardExchanged: (card: BusinessCard) => void;
  setSelectedCard: (card: BusinessCard) => void;
  setCurrentView: (view: ViewType) => void;
  onSelectMyCard: (index: number) => void;
  myUserId?: number;
  accessToken?: string;
}

const styles = appStyles;

export default function ExchangeFlow({
  myCards,
  onOpenScanner,
  onNewCardExchanged,
  setSelectedCard,
  setCurrentView,
  onSelectMyCard,
  myUserId,
  accessToken,
}: Props): React.JSX.Element {

  const { fcmReady } = useFCMReady(!!accessToken, accessToken || null);
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);
  // HCE/Reader 모드 상태: reader모드로 시작 위로 스와이프시 reader->hce로 변경
  const [nfcMode, setNfcMode] = useState<'reader' | 'hce'>('reader');
  const wait = (ms:number)=>new Promise(r=>setTimeout(r, ms));
  // STOMP 연결 상태 모니터링
  const { isConnected: isStompConnected } = useStompMessaging(
    () => {}, // setCards 더미 함수
    {
      isLoggedIn: !!accessToken,
      accessToken: accessToken || null,
    }
  );

  const deriveMyToken = (card: Partial<BusinessCard> | undefined): string => {
    // Format: "userId:cardId" for NFC exchange(NFC 태깅을 했을때 HCE쪽 교환 토큰)
    const cardId = card?.id ?? null;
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
      Alert.alert('내 명함이 없습니다', '먼저 내 명함을 만들어주세요.', [{ text: '확인' }]);
      return;
    }

    // Debug: Show myUserId and cardId before starting NFC
    const currentCard = myCards[activeMyCardIndex];
    const cardId = currentCard?.id;
    const debugInfo = `myUserId: ${myUserId || 'NULL'}\ncardId: ${cardId || 'NULL'}\naccessToken: ${accessToken ? '있음' : 'NULL'}`;
    
    Alert.alert('🔍 NFC 교환 시작 전 확인', debugInfo, [
      {
        text: '계속',
        onPress: () => {
          setExchangeSession({ status: 'ready' });
          console.log('[Exchange] NFC 교환 시작');
        }
      },
      { text: '취소' }
    ]);
  };

  const handlePeerToken = async (peerToken: string): Promise<void> => {
    console.log('[Exchange] Peer token received:', peerToken);
    
    try {
      // peerToken 파싱: "userId:cardId" 형식
      const [peerId, peerCardId] = peerToken.split(':');
      const myCardId = myExchangeCard;
      
      if (!peerId || !peerCardId || !myCardId) {
        throw new Error(`토큰 파싱 실패: peerId=${peerId}, peerCardId=${peerCardId}, myCardId=${myCardId}`);
      }

      Alert.alert('1 파싱 결과', `peerId: ${peerId}\npeerCardId: ${peerCardId}\nmyCardId: ${myCardId}`);
      
      if (!peerCardId || !accessToken || !myCardId) {
        throw new Error(`상대방 명함 정보가 부족합니다.`);
      }
      
      console.log('[Exchange] Parsed peer info - userId:', peerId, 'cardId:', peerCardId);

      // 1) 교환 세션 생성
      Alert.alert('2 교환 세션 생성', '서버에 교환 요청 시작...');
      const sessionResponse = await createExchangeSession(
        {
          partnerUserId: Number(peerId),
          myCardId: Number(myCardId),
          partnerCardId: Number(peerCardId),
        },
        accessToken
      );
      console.log('[Exchange] API 응답:', JSON.stringify(sessionResponse, null, 2));
      Alert.alert('✅ API 응답', `상태: ${sessionResponse.status}\n응답 전체: ${JSON.stringify(sessionResponse)}`);
      Alert.alert('✅ 교환 세션 완료', '서버에 교환 요청이 성공했습니다');

    } catch (error) {
      console.error('[Exchange] peerToken 처리 실패:', error);
      Alert.alert('오류', error instanceof Error ? error.message : 'NFC 데이터 처리에 실패했습니다.');
      setExchangeSession({ status: 'idle' });
    }
  };

  const handleSuccessAnimationComplete = (): void => {
    if (exchangeSession.matchedUser) {
      const newCard: BusinessCard = exchangeSession.matchedUser as BusinessCard;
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

  const myToken = deriveMyToken(myCards[activeMyCardIndex]);
  return (
    <>
      <View style={styles.exchangeContainer}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onOpenScanner} style={styles.scanButton}>
            <Text style={styles.scanButtonText}>명함 스캔</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.exchangeArea}>
          {exchangeSession.status === 'idle' && nfcMode === 'reader' && (
            <ExchangeCard
              cards={myCards}
              onSwipeUp={async() => {
                if (!isStompConnected || !fcmReady) {
                  await wait(800); // 잠시 대기 후 다시 확인
                }
                if (!isStompConnected && !fcmReady) {
                  Alert.alert('연결 대기 중', '명함 교환을 위해 서버 연결을 기다리는 중입니다. 잠시 후 다시 시도해주세요.', [{ text: '확인' }]);
                  return;
                }
                setNfcMode('hce');
                setExchangeSession({ status: 'ready' });
              }}
              isReady={isStompConnected || fcmReady}
              onCardClick={(index) => onSelectMyCard(index)}
              onCardChange={setActiveMyCardIndex}
            />
          )}
          {exchangeSession.status === 'ready' && nfcMode === 'hce' && (
            <View>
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
        </View>
      </View>

      {exchangeSession.status === 'success' && (
        <SuccessAnimation onComplete={handleSuccessAnimationComplete} />
      )}

      {exchangeSession.status === 'completed' && (
        <ExchangeComplete card={exchangeSession.matchedUser || null} onClose={handleExchangeComplete} />
      )}
    </>
  );
}
