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
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);

  const deriveMyToken = (card: Partial<BusinessCard> | undefined, index: number): string => {
    // Format: "userId:cardId" for NFC exchange
    const cardId = card?.id ?? `local-${index + 1}`;
    if (myUserId) {
      return `${myUserId}:${cardId}`;
    }
    return cardId;
  };

  const handleSwipeUp = async (): Promise<void> => {
    if (!myCards.length) {
      Alert.alert('내 명함이 없습니다', '먼저 내 명함을 만들어주세요.', [{ text: '확인' }]);
      return;
    }

    // Start NFC exchange without server session
    setExchangeSession({ status: 'ready' });
    console.log('[Exchange] NFC 교환 시작');
  };

  const handlePeerToken = async (peerToken: string): Promise<void> => {
    console.log('[Exchange] Peer token received:', peerToken);
    
    // Mock peer card data for UI flow
    const mockPeerCard: BusinessCard = {
      id: `peer-${Date.now()}`,
      name: '상대방 사용자',
      company: 'Demo Corp',
      position: '동료',
      exchangedAt: new Date(),
    };

    setExchangeSession({ status: 'matching', matchedUser: mockPeerCard });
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
              onSwipeUp={handleSwipeUp}
              isReady={false}
              onCardClick={(index) => onSelectMyCard(index)}
              onCardChange={setActiveMyCardIndex}
            />
          )}
        </View>
      </View>

      {exchangeSession.status === 'ready' && (
        <NFCExchange
          visible={true}
          myToken={deriveMyToken(myCards[activeMyCardIndex], activeMyCardIndex)}
          onPeerToken={handlePeerToken}
          onCancel={handleCancelExchange}
          myUserId={myUserId}
          myCardId={myCards[activeMyCardIndex]?.id ? parseInt(myCards[activeMyCardIndex].id as string, 10) : undefined}
          accessToken={accessToken}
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
