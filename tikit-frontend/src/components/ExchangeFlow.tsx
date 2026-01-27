import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { appStyles } from '@/styles/app.styles';
import { BusinessCard, ViewType, ExchangeSession } from '@/types';
import { API_BASE_URL } from '@/config/api';

import { ExchangeCard } from '@/components/BusinessCard/ExchangeCard';
import { NFCExchange } from '@/components/NFCExchange';
import { SuccessAnimation } from '@/components/SuccessAnimation';
import { MatchConfirmation } from '@/components/MatchConfirmation';
import { ExchangeComplete } from '@/components/ExchangeComplete';

interface Props {
  myCards: Partial<BusinessCard>[];
  onOpenScanner: (myCardId?: number) => void;
  onNavigateNFCExchange: (myCardId?: number) => void;
  onNewCardExchanged: (card: BusinessCard) => void;
  setSelectedCard: (card: BusinessCard) => void;
  setCurrentView: (view: ViewType) => void;
  onSelectMyCard: (index: number) => void;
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
}: Props): React.JSX.Element {
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [oneTimeCode, setOneTimeCode] = useState<string | null>(null);

  const deriveMyToken = (card: Partial<BusinessCard> | undefined, index: number): string => {
    return card?.id ?? `local-${index + 1}`;
  };

  const createExchangeSession = async (myToken: string): Promise<{ sessionId: string; oneTimeCode: string }> => {
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 모의 세션을 생성합니다.');
      const mockSessionId = `session-${Date.now()}`;
      const mockCode = Math.random().toString(36).substring(2, 8).toUpperCase();
      return { sessionId: mockSessionId, oneTimeCode: mockCode };
    }

    const response = await fetch(`${API_BASE_URL}/exchange/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ myToken, method: 'nfc' }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`세션 생성 실패: ${response.status} ${message}`);
    }

    const data = await response.json();
    return { sessionId: data.sessionId, oneTimeCode: data.oneTimeCode };
  };

  const confirmExchange = async (
    currentSessionId: string,
    myToken: string,
    peerOneTimeCode?: string
  ): Promise<{ status: string; peerCard?: BusinessCard }> => {
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 모의 확인을 진행합니다.');
      return {
        status: 'confirmed',
        peerCard: {
          id: `peer-${Date.now()}`,
          name: '상대방 사용자',
          company: 'Demo Corp',
          position: '동료',
          exchangedAt: new Date(),
        },
      };
    }

    const response = await fetch(`${API_BASE_URL}/exchange/sessions/${currentSessionId}/confirm`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: myToken, oneTimeCode: peerOneTimeCode }),
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(`교환 확인 실패: ${response.status} ${message}`);
    }

    const data = await response.json();
    return { status: data.status, peerCard: data.peerCard || data.card };
  };

  const handleSwipeUp = async (): Promise<void> => {
    if (!myCards.length) {
      Alert.alert('내 명함이 없습니다', '먼저 내 명함을 만들어주세요.', [{ text: '확인' }]);
      return;
    }

    const activeCard = myCards[activeMyCardIndex] || myCards[0];
    const myToken = deriveMyToken(activeCard, activeMyCardIndex);

    try {
      const { sessionId: newSessionId, oneTimeCode: newCode } = await createExchangeSession(myToken);
      setSessionId(newSessionId);
      setOneTimeCode(newCode);
      setExchangeSession({ status: 'ready' });
      console.log('교환 세션 생성:', { sessionId: newSessionId, oneTimeCode: newCode });
    } catch (error: any) {
      console.error('세션 생성 실패:', error);
      Alert.alert('교환 시작 실패', error?.message || '세션을 생성할 수 없습니다.');
    }
  };

  const handlePeerToken = async (peerToken: string): Promise<void> => {
    if (!sessionId) {
      Alert.alert('오류', '세션이 생성되지 않았습니다.');
      setExchangeSession({ status: 'idle' });
      return;
    }

    const activeCard = myCards[activeMyCardIndex] || myCards[0];
    const myToken = deriveMyToken(activeCard, activeMyCardIndex);

    try {
      const result = await confirmExchange(sessionId, myToken, peerToken);

      if (result.status === 'confirmed' && result.peerCard) {
        setExchangeSession({ status: 'matching', matchedUser: result.peerCard });
      } else if (result.status === 'pending') {
        Alert.alert('대기 중', '상대방이 확인할 때까지 기다려주세요.');
        setExchangeSession({ status: 'idle' });
      } else {
        throw new Error('알 수 없는 상태입니다.');
      }
    } catch (error: any) {
      console.error('교환 확인 실패:', error);
      Alert.alert('교환 실패', error?.message || '교환 확인 중 오류가 발생했습니다.');
      setExchangeSession({ status: 'idle' });
      setSessionId(null);
      setOneTimeCode(null);
    }
  };

  const handleSuccessAnimationComplete = (): void => {
    if (exchangeSession.matchedUser) {
      setExchangeSession({ status: 'confirming', matchedUser: exchangeSession.matchedUser });
    }
  };

  const handleConfirmMatch = (): void => {
    if (exchangeSession.matchedUser) {
      const newCard: BusinessCard = exchangeSession.matchedUser as BusinessCard;
      onNewCardExchanged(newCard);
      setExchangeSession({ status: 'completed', matchedUser: newCard });
    }
  };

  const handleRejectMatch = (): void => {
    setExchangeSession({ status: 'ready' });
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
    setSessionId(null);
    setOneTimeCode(null);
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
          {exchangeSession.status === 'idle' && (
            <ExchangeCard
              cards={myCards}
              onSwipeUp={(myCardId) => onNavigateNFCExchange(myCardId)}
              isReady={false}
              onCardClick={(index) => onSelectMyCard(index)}
              onCardChange={setActiveMyCardIndex}
            />
          )}
        </View>
      </View>

      {exchangeSession.status === 'ready' && sessionId && oneTimeCode && (
        <NFCExchange
          visible={true}
          myToken={oneTimeCode}
          onPeerToken={handlePeerToken}
          onCancel={handleCancelExchange}
        />
      )}

      {exchangeSession.status === 'matching' && (
        <SuccessAnimation onComplete={handleSuccessAnimationComplete} />
      )}

      {exchangeSession.status === 'confirming' && (
        <MatchConfirmation
          matchedCard={exchangeSession.matchedUser || null}
          onConfirm={handleConfirmMatch}
          onReject={handleRejectMatch}
        />
      )}

      {exchangeSession.status === 'completed' && (
        <ExchangeComplete card={exchangeSession.matchedUser || null} onClose={handleExchangeComplete} />
      )}
    </>
  );
}
