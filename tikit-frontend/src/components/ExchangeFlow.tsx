import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, SafeAreaView, Platform, StatusBar } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard, ViewType, ExchangeSession } from '@/types';
import { API_BASE_URL } from '@/config/api';

import { ExchangeCard } from '@/components/BusinessCard/ExchangeCard';
import { NFCExchange } from '@/components/NFCExchange';
import { SidebarMenu } from '@/components/SidebarMenu';
import { AccessPassCard } from '../components/AccessPassCard'; // 출입증 카드 컴포넌트 (없으면 아래 참고)

// 필요한 다른 컴포넌트들 import...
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

export default function ExchangeFlow({
  myCards,
  onOpenScanner,
  onNavigateNFCExchange,
  onNewCardExchanged,
  setSelectedCard,
  setCurrentView,
  onSelectMyCard,
}: Props): React.JSX.Element {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'pass'>('card'); // 'card' or 'pass'
  const [activeMyCardIndex, setActiveMyCardIndex] = useState(0);

  // ... (기존 비즈니스 로직 state들: exchangeSession, sessionId 등 그대로 유지) ...
  const [exchangeSession, setExchangeSession] = useState<ExchangeSession>({ status: 'idle' });
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [oneTimeCode, setOneTimeCode] = useState<string | null>(null);

  // ... (기존 함수들: createExchangeSession, confirmExchange 등은 그대로 두세요) ...
  // (지면 관계상 로직 부분은 생략했습니다. 기존 코드를 그대로 쓰시면 됩니다.)
  
  const handleSwipeUp = () => {
     // 기존 handleSwipeUp 로직 그대로 사용
     console.log('Swiped Up!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />
      
      {/* ✅ 1. 상단 헤더 (완벽한 일직선 정렬) */}
      <View style={styles.header}>
        {/* 왼쪽: 햄버거 메뉴 */}
        <TouchableOpacity onPress={() => setIsSidebarOpen(true)} style={styles.iconButton}>
          <Feather name="menu" size={24} color="#fff" />
        </TouchableOpacity>

        {/* 중앙: 모드 전환 토글 (알약 모양) */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            style={[styles.toggleButton, activeTab === 'card' && styles.activeToggle]} 
            onPress={() => setActiveTab('card')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, activeTab === 'card' && styles.activeToggleText]}>명함</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.toggleButton, activeTab === 'pass' && styles.activeToggle]} 
            onPress={() => setActiveTab('pass')}
            activeOpacity={0.8}
          >
            <Text style={[styles.toggleText, activeTab === 'pass' && styles.activeToggleText]}>출입증</Text>
          </TouchableOpacity>
        </View>

        {/* 오른쪽: 알림 아이콘 */}
        <TouchableOpacity style={styles.iconButton}>
          <View>
            <Feather name="bell" size={24} color="#fff" />
            <View style={styles.badge} />
          </View>
        </TouchableOpacity>
      </View>


      {/* ✅ 2. 메인 컨텐츠 영역 */}
      <View style={styles.content}>
        {activeTab === 'card' ? (
          /* 명함 모드 */
          <ExchangeCard
            cards={myCards}
            onSwipeUp={handleSwipeUp}
            isReady={false}
            onCardClick={(index) => onSelectMyCard(index)}
            onCardChange={setActiveMyCardIndex}
          />
        ) : (
          /* 출입증 모드 (AccessPassCard가 있다면 사용) */
           <View style={{flex:1, justifyContent:'center', alignItems:'center'}}>
             <Text style={{color:'white'}}>출입증 화면</Text>
             {/* <AccessPassCard ... props /> */}
           </View>
        )}
      </View>

      {/* 사이드바 메뉴 */}
      <SidebarMenu
        visible={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        onScanClick={() => {
          setIsSidebarOpen(false);
          onOpenScanner();
        }}
        userName={myCards[activeMyCardIndex]?.name || '사용자'}
        userEmail={myCards[activeMyCardIndex]?.email || ''}
      />
      
      {/* ... (나머지 모달들: NFCExchange, SuccessAnimation 등 기존 코드 유지) ... */}

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#111827', // 전체 배경색 (Gray-900)
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    zIndex: 50,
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
  activeToggle: {
    backgroundColor: '#8B5CF6', // Violet-500 (활성 상태 배경)
    shadowColor: '#8B5CF6',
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
    color: '#FFFFFF', // 활성 텍스트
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
    borderColor: '#111827',
  },
  content: {
    flex: 1,
    // 필요하다면 배경색 지정
  }
});