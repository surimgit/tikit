import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard, ViewType, ExchangeSession } from '@/types';
import { API_BASE_URL } from '@/config/api';
import { exchangeFlowStyles as styles } from '@/styles/screens/exchangeFlow.styles';

import { ExchangeCard } from '@/screens/exchange/ExchangeCard';
import { NFCExchange } from '@/screens/exchange/NFCExchange';
import { SidebarMenu } from '@/components/layout/SidebarMenu';
import { AccessPassCard } from '@/components/BusinessCard/AccessPassCard';
import { AccessApproved } from '@/components/BusinessCard/AccessApproved';
import { AccessAuthModal } from '@/components/BusinessCard/AccessAuthModal';
import { SuccessAnimation } from '@/components/exchange/SuccessAnimation';
import { MatchConfirmation } from '@/components/exchange/MatchConfirmation';
import { ExchangeComplete } from '@/screens/exchange/ExchangeComplete';

interface Props {
  myCards: Partial<BusinessCard>[];
  onOpenScanner: (myCardId?: number) => void;
  onNavigateNFCExchange: (myCardId?: number) => void;
  onNewCardExchanged: (card: BusinessCard) => void;
  setSelectedCard: (card: BusinessCard) => void;
  setCurrentView: (view: ViewType) => void;
  onSelectMyCard: (index: number) => void;
  onLogout: () => Promise<boolean>;
}

export default function ExchangeFlow({
  myCards,
  onOpenScanner,
  onNavigateNFCExchange,
  onNewCardExchanged,
  setSelectedCard,
  setCurrentView,
  onSelectMyCard,
  onLogout,
}: Props): React.JSX.Element {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'pass'>('card');
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);
  const [showAccessAuthModal, setShowAccessAuthModal] = useState(false);
  const [showAccessApproved, setShowAccessApproved] = useState(false);
  const [showNFCExchange, setShowNFCExchange] = useState(false);
  const [showSuccessAnimation, setShowSuccessAnimation] = useState(false);
  const [showMatchConfirmation, setShowMatchConfirmation] = useState(false);
  const [showExchangeComplete, setShowExchangeComplete] = useState(false);
  const [matchedCards, setMatchedCards] = useState<BusinessCard[]>([]);
  const [selectedExchangeCard, setSelectedExchangeCard] = useState<BusinessCard | null>(null);

  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [oneTimeCode, setOneTimeCode] = useState<string | null>(null);

  const getPrimaryColor = (designType?: string) => {
    switch (designType) {
      case 'blue': return '#6366F1';
      case 'green': return '#10B981';
      case 'red': return '#EF4444';
      case 'brown': return '#92400E';
      case 'purple': return '#7C3AED';
      default: return '#8B5CF6';
    }
  };
  const primaryColor = getPrimaryColor(myCards[activeMyCardIndex]?.designType);

  const handleSwipeUp = () => {
    if (activeTab === 'pass') {
      setShowAccessAuthModal(true);
    } else {
      setShowNFCExchange(true);
    }
  };
  const handleAccessAuthComplete = () => {
    setShowAccessAuthModal(false);
    setShowAccessApproved(true);
  };
  const handleAccessAuthCancel = () => {
    setShowAccessAuthModal(false);
  };
  const handleNFCExchangeComplete = async (peerToken: string) => {
    setShowNFCExchange(false);
    setShowSuccessAnimation(true);
  };
  const handleSuccessAnimationComplete = () => {
    setShowSuccessAnimation(false);
    const dummyCards: BusinessCard[] = [
      {
        id: '1',
        name: '강다혜',
        company: 'Innovation Labs',
        position: 'Software Engineer',
        email: 'dahye@innovationlabs.com',
        phone: '010-7890-1234',
      } as BusinessCard,
      {
        id: '2',
        name: '김철수',
        company: 'Innovation Labs',
        position: '시니어 개발자',
        email: 'chulsoo@innovationlabs.com',
        phone: '010-1234-5678',
      } as BusinessCard,
      {
        id: '3',
        name: '이영희',
        company: 'Innovation Labs',
        position: '마케팅 팀장',
        email: 'younghee@innovationlabs.com',
        phone: '010-9876-5432',
      } as BusinessCard,
    ];

    setMatchedCards(dummyCards);
    setShowMatchConfirmation(true);
  };
  const handleExchangeConfirm = (selectedCard: BusinessCard) => {
    setSelectedExchangeCard(selectedCard);
    setShowMatchConfirmation(false);
    setShowExchangeComplete(true);
    onNewCardExchanged(selectedCard);
  };
  const handleExchangeReject = () => {
    setShowMatchConfirmation(false);
    setMatchedCards([]);
  };
  const handleExchangeCompleteClose = () => {
    setShowExchangeComplete(false);
    setSelectedExchangeCard(null);
  };
  const handleContinueExchange = () => {
    setShowExchangeComplete(false);
    setSelectedExchangeCard(null);
    setShowNFCExchange(true);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#0A0E27" />
      
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setIsSidebarOpen(true)} style={styles.iconButton}>
          <Feather name="menu" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            style={[
              styles.toggleButton,
              activeTab === 'card' && [styles.activeToggleCard, { backgroundColor: primaryColor, shadowColor: primaryColor }],
            ]}
            onPress={() => setActiveTab('card')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, activeTab === 'card' && styles.activeToggleText]}>명함</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, activeTab === 'pass' && styles.activeTogglePass]} 
            onPress={() => setActiveTab('pass')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, activeTab === 'pass' && styles.activeToggleTextPass]}>출입증</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.iconButton}
          onPress={() => setCurrentView('notifications')}
        >
          <View>
            <Feather name="bell" size={24} color="#fff" />
            <View style={styles.badge} />
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === 'card' ? (
          <ExchangeCard
            cards={myCards}
            onSwipeUp={handleSwipeUp}
            isReady={false}
            onCardClick={(index) => onSelectMyCard(index)}
            onCardChange={setActiveMyCardIndex}
          />
        ) : (
          <AccessPassCard
            cards={myCards}
            onSwipeUp={handleSwipeUp}
            isReady={false}
            onCardClick={(index) => onSelectMyCard(index)}
          />
        )}
      </View>

      <SidebarMenu
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onScanClick={() => {
          setIsSidebarOpen(false);
          onOpenScanner();
        }}
        onAccountClick={() => setCurrentView('account')}
        onNoticesClick={() => setCurrentView('notices')}
        onGuideClick={() => setCurrentView('guide')}
        onSettingsClick={() => setCurrentView('settings')}
        onLogout={onLogout}
        userName={myCards[activeMyCardIndex]?.name || '사용자'}
        userEmail={myCards[activeMyCardIndex]?.email || ''}
      />

      {showAccessAuthModal && (
        <AccessAuthModal
          visible={showAccessAuthModal}
          onComplete={handleAccessAuthComplete}
          onCancel={handleAccessAuthCancel}
        />
      )}

      {showAccessApproved && (
        <AccessApproved onClose={() => setShowAccessApproved(false)} />
      )}

      {showNFCExchange && (
        <NFCExchange
          visible={showNFCExchange}
          myToken={oneTimeCode || 'dummy-token'}
          onPeerToken={handleNFCExchangeComplete}
          onCancel={() => setShowNFCExchange(false)}
        />
      )}

      {showSuccessAnimation && (
        <SuccessAnimation onComplete={handleSuccessAnimationComplete} />
      )}

      {showMatchConfirmation && (
        <MatchConfirmation
          matchedCards={matchedCards}
          onConfirm={handleExchangeConfirm}
          onReject={handleExchangeReject}
        />
      )}

      {showExchangeComplete && selectedExchangeCard && (
        <ExchangeComplete
          card={selectedExchangeCard}
          onClose={handleExchangeCompleteClose}
          onContinueExchange={handleContinueExchange}
        />
      )}

    </SafeAreaView>
  );
}