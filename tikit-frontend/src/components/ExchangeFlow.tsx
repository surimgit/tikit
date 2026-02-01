import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { appStyles } from '@/styles/app.styles';
import { BusinessCard, ViewType, ExchangeSession } from '@/types';
import { createExchangeSession } from '@/api/exchange';
import { fetchWalletCards, fetchWalletCardDetail } from '@/api/wallet';
import { useStompMessaging } from '@/hooks/useStompMessaging';

import { ExchangeCard } from '@/components/BusinessCard/ExchangeCard';
import { NFCExchange } from '@/components/NFCExchange';
import { SuccessAnimation } from '@/components/SuccessAnimation';
import { ExchangeComplete } from '@/components/ExchangeComplete';

interface Props {
  myCards: Partial<BusinessCard>[];
  onOpenScanner: (myCardId?: number) => void;
  onNavigateNFCExchange: (myCardId?: number) => void;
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
  onNavigateNFCExchange,
  onNewCardExchanged,
  setSelectedCard,
  setCurrentView,
  onSelectMyCard,
  myUserId,
  accessToken,
}: Props): React.JSX.Element {
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);
  // HCE/Reader 모드 상태: 'hce'로 시작, 스와이프 시 'reader'로 전환
  const [nfcMode, setNfcMode] = useState<'reader' | 'hce'>('hce');

  // STOMP 연결 상태 모니터링
  const { isConnected: isStompConnected } = useStompMessaging(
    () => {}, // setCards 더미 함수
    {
      isLoggedIn: !!accessToken,
      accessToken: accessToken || null,
    }
  );

  const deriveMyToken = (card: Partial<BusinessCard> | undefined, index: number): string => {
    // Format: "userId:cardId" for NFC exchange
    const cardId = card?.id ?? `local-${index + 1}`;
    
    console.log('[ExchangeFlow] deriveMyToken - myUserId:', myUserId, 'cardId:', cardId);
    
    if (myUserId && cardId) {
      const token = `${myUserId}:${cardId}`;
      console.log('[ExchangeFlow] Generated token:', token);
      return token;
    }
    
    console.warn('[ExchangeFlow] myUserId or cardId missing, using fallback:', cardId);
    return String(cardId);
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
      const parts = peerToken.split(':');
      const peerId = parts[0];
      const peerCardId = parts[1];
      const myCardId = myCards[activeMyCardIndex]?.id;
      
      Alert.alert('1️⃣ 파싱 결과', `peerId: ${peerId}\npeerCardId: ${peerCardId}\nmyCardId: ${myCardId}`);
      
      if (!peerCardId || !accessToken || !myCardId) {
        throw new Error('상대방 명함 정보가 부족합니다.');
      }
      
      console.log('[Exchange] Parsed peer info - userId:', peerId, 'cardId:', peerCardId);

      // 1) 교환 세션 생성
      Alert.alert('2️⃣ 교환 세션 생성', '서버에 교환 요청 시작...');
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

      const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
      // 2) wallet 재조회 (명함이 추가될 때까지 폴링)
      /*
      Alert.alert('3️⃣ Wallet 폴링', '명함이 추가될 때까지 확인 중...');
      let refreshedCardId: number | undefined;
      const maxAttempts = 10;
      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        const refreshedCards = await fetchWalletCards(accessToken);
        console.log(`[Exchange] 폴링 ${attempt}/${maxAttempts} - refreshedCards:`, refreshedCards);
        console.log(`[Exchange] 찾는 카드 ID: ${peerCardId} (type: ${typeof peerCardId})`);
        console.log(`[Exchange] Wallet의 카드 IDs:`, refreshedCards.map(c => `${c.id}(${typeof c.id})`).join(', '));
        
        refreshedCardId = refreshedCards.find((card) => card.id === Number(peerCardId))?.id;
        
        Alert.alert(`폴링 ${attempt}/${maxAttempts}`, `Wallet: ${refreshedCards.length}개 명함\n찾는 ID: ${peerCardId}\n발견: ${refreshedCardId ? '✅' : '❌'}\n\nWallet IDs: ${refreshedCards.map(c => c.id).join(', ')}`);

        if (refreshedCardId) {
          break;
        }

        if (attempt < maxAttempts) {
          await sleep(3000);
        }
      }

      if (!refreshedCardId) {
        Alert.alert('❌ 폴링 실패', '명함이 wallet에 추가되지 않았습니다');
        throw new Error('명함이 아직 추가되지 않았습니다. 잠시 후 다시 시도해주세요.');
      }
      
      Alert.alert('✅ Wallet 폴링 완료', `명함 ID: ${refreshedCardId}`);
      */

      // 3) 상세 조회
      /*
      Alert.alert('4️⃣ 상세 조회', '명함 상세 정보 가져오는 중...');
      const peerCard = await fetchWalletCardDetail(accessToken, Number(refreshedCardId));
      Alert.alert('✅ 상세 조회 완료', `이름: ${peerCard.name}\n회사: ${peerCard.company || '없음'}`);
      
      // NFC 태깅은 교환 의지 표현이므로 자동으로 success 상태로 진행
      Alert.alert('5️⃣ 완료', '교환 성공 애니메이션 표시');
      setExchangeSession({ status: 'success', matchedUser: peerCard });
      */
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

  return (
    <>
      <View style={styles.exchangeContainer}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={onOpenScanner} style={styles.scanButton}>
            <Text style={styles.scanButtonText}>명함 스캔</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.exchangeArea}>
          {exchangeSession.status === 'idle' && nfcMode === 'hce' && (
            <ExchangeCard
              cards={myCards}
              onSwipeUp={() => {
                setNfcMode('reader');
                setExchangeSession({ status: 'ready' });
              }}
              isReady={false}
              onCardClick={(index) => onSelectMyCard(index)}
              onCardChange={setActiveMyCardIndex}
            />
          )}
          {exchangeSession.status === 'ready' && nfcMode === 'reader' && (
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
              <NFCExchange
                visible={true}
                myToken={deriveMyToken(myCards[activeMyCardIndex], activeMyCardIndex)}
                onPeerToken={handlePeerToken}
                onCancel={() => {
                  setNfcMode('hce');
                  handleCancelExchange();
                }}
              />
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
