import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard, ViewType, ExchangeSession } from '@/types';
import { API_BASE_URL } from '@/config/api';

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

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#000000', // 전체 배경색 (다크 네이비)
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    zIndex: 50,
    marginTop: -20,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    // hover 효과를 위한 배경색 (선택사항)
    // backgroundColor: 'rgba(255,255,255,0.05)', 
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#1F2937', // Gray-800
    borderRadius: 20,
    padding: 4,
    width: 160,
    height: 40,
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  activeToggleCard: {
    backgroundColor: '#8B5CF6', // Violet-500 (명함 활성 상태)
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  activeTogglePass: {
    backgroundColor: '#E5E7EB', // 출입증과 같은 밝은 은색 (출입증 활성 상태)
    shadowColor: '#D1D5DB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleText: {
    color: '#9CA3AF', // Gray-400 (비활성 텍스트)
    fontSize: 14,
    fontWeight: '600',
  },
  activeToggleText: {
    color: '#FFFFFF', // 명함 활성 텍스트
    fontWeight: '700',
  },
  activeToggleTextPass: {
    color: '#1F2937', // 출입증 활성 텍스트 (어두운 색상)
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444', // Red-500
    borderWidth: 1.5,
    borderColor: '#0A0E27',
  },
  content: {
    flex: 1,
    // 필요하다면 배경색 지정
  }
});