import React, { useReducer, useEffect, useState } from 'react';
import { View, StatusBar, TouchableOpacity, Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { BusinessCard } from './types/index';
import { mockCards } from '@/data/mockData';

// State & Handlers
import { appReducer, initialState } from '@/app/state/app.reducer';
import { useAppHandlers } from '@/app/useAppHandlers';

// UI Components
import { AppScreen } from '@/app/AppScreen';
import { AppModals } from '@/app/AppModals';
import HamburgerMenu from '@/components/HamburgerMenu';
import { BottomNav } from '@/components/BottomNav';
import { SplashScreen } from '@/screens/SplashScreen';

// Hooks
import { useKakaoAuth } from '@/hooks/useKakaoAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useMyCards } from '@/hooks/useMyCards';
import { useLoginHandler } from '@/hooks/useLoginHandler';
import { useLogoutHandler } from '@/hooks/useLogoutHandler';
import { appStyles } from '@/styles/app.styles';

const styles = appStyles;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [cards, setCards] = useState<BusinessCard[]>(mockCards);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn } = useKakaoAuth();
  const { myCards, setMyCards, setMainCard, updateAllCardsWithData } = useMyCards(isLoggedIn, accessToken);
  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll, refresh } = useNotifications(undefined, { isLoggedIn, accessToken });

  // Handlers
  const { handleScanComplete, handleCreateCard, handleViewChange, handleUpdateCard, handleNotificationClick, handleLoginSuccess, handleRefreshMyInfo, handleDeleteCard, handleRestoreCard, handlePermanentDelete, handleDeleteMyCard, handleStartNFCExchange, handleCompleteNFCExchange } = useAppHandlers({
    state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, notifications, markAsRead, markAllAsRead,
  });

  // Sync login state
  useLoginHandler({ isLoggedIn, state, dispatch });

  // Sync logout state
  useLogoutHandler({ isLoggedIn, state, dispatch });

  // 🔥 일회성: 명함 데이터 자동 업데이트 (한 번만 실행)
  useEffect(() => {
    const checkAndUpdateCards = async () => {
      try {
        const hasUpdated = await AsyncStorage.getItem('cardsUpdated');
        
        if (isLoggedIn && accessToken && myCards.length === 4 && !hasUpdated) {
          console.log('🔥 명함 자동 업데이트 시작...');
          await updateAllCardsWithData(accessToken);
          await AsyncStorage.setItem('cardsUpdated', 'true');
        }
      } catch (error) {
        console.error('❌ 명함 업데이트 확인 실패:', error);
      }
    };

    checkAndUpdateCards();
  }, [isLoggedIn, accessToken, myCards.length]);

  // 스플래시 화면 표시
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 상단 고정 헤더 - 교환 페이지에만 표시 */}
      {state.screen.hasStarted && state.screen.currentView === 'exchange' && (
        <View style={styles.header}>
          {/* 왼쪽 - 햄버거 버튼만 */}
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => setIsHamburgerOpen(true)} style={styles.hamburgerButton}>
              <View style={styles.hamburgerIcon}>
                <View style={styles.hamburgerLine} />
                <View style={styles.hamburgerLine} />
                <View style={styles.hamburgerLine} />
              </View>
            </TouchableOpacity>
          </View>
          
          {/* 중앙 - 탭 */}
          <View style={styles.headerCenter}>
            <View style={styles.headerTabContainer}>
              <TouchableOpacity 
                style={[styles.headerTab, state.screen.activeTab === 'card' && { backgroundColor: '#7C3AED' }]}
                onPress={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'card' })}
              >
                <Text style={[styles.headerTabText, state.screen.activeTab === 'card' && styles.activeTabText]}>명함</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.headerTab, state.screen.activeTab === 'pass' && { backgroundColor: '#A8B2C1' }]}
                onPress={() => dispatch({ type: 'SET_ACTIVE_TAB', tab: 'pass' })}
              >
                <Text style={[styles.headerTabText, state.screen.activeTab === 'pass' && styles.activeTabText]}>출입증</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          {/* 오른쪽 - 알림 */}
          <View style={styles.headerRight}>
            <TouchableOpacity 
              onPress={() => dispatch({ type: 'OPEN_MODAL', modal: 'NOTIFICATIONS' })}
              style={styles.notificationButton}
            >
              <Ionicons name="notifications" size={24} color="#E5E7EB" />
              {unreadCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationBadgeText}>{unreadCount}</Text>
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* 메인 콘텐츠 영역 */}
      <View style={styles.mainContent}>
        <AppScreen
          state={state}
          dispatch={dispatch}
          isLoggedIn={isLoggedIn}
          cards={cards}
          myCards={myCards}
          notifications={notifications}
          accessToken={accessToken}
          handleLogin={handleLogin}
          handleNormalLogin={handleNormalLogin}
          handleSimpleLogin={handleSimpleLogin}
          onScanComplete={handleScanComplete}
          onNewCardExchanged={(card) => setCards([card, ...cards])}
          onDeleteCard={handleDeleteCard}
          onRestoreCard={handleRestoreCard}
          onPermanentDelete={handlePermanentDelete}
          onDeleteMyCard={handleDeleteMyCard}
          onUpdateCard={handleUpdateCard}
          onNotificationClick={handleNotificationClick}
          onMarkAsRead={markAsRead}
          onMarkAllAsRead={markAllAsRead}
          onLoginSuccess={handleLoginSuccess}
        />
      </View>

      {state.screen.hasStarted && (
        <BottomNav currentView={state.screen.currentView} onViewChange={handleViewChange} />
      )}

      <AppModals
        state={state}
        dispatch={dispatch}
        myCards={myCards}
        setMyCards={setMyCards}
        notifications={notifications}
        userInfo={userInfo}
        accessToken={accessToken}
        isRefreshingMyInfo={state.isRefreshingMyInfo}
        onScanComplete={handleScanComplete}
        onCreateCard={handleCreateCard}
        onSetMainCard={(id) => setMainCard(id, accessToken!)}
        onNotificationClick={handleNotificationClick}
        onMarkAsRead={markAsRead}
        onMarkAllAsRead={markAllAsRead}
        onDeleteAllNotifications={deleteAll}
        onRefreshMyInfo={handleRefreshMyInfo}
        onDeleteMyCard={handleDeleteMyCard}
        onCompleteNFCExchange={handleCompleteNFCExchange}
      />

      {/* 햄버거 메뉴 - 최상위 레벨에서 렌더링 */}
      {isHamburgerOpen && (
        <HamburgerMenu
          isLoggedIn={isLoggedIn}
          userInfo={userInfo}
          unreadCount={unreadCount}
          isOpen={isHamburgerOpen}
          onClose={() => setIsHamburgerOpen(false)}
          onOpenNotifications={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'NOTIFICATIONS' });
          }}
          onOpenMyInfo={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'MY_INFO' });
          }}
          onOpenMyCards={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'NAVIGATE', view: 'mycards' });
          }}
          onOpenScanner={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'ADD_CARD' });
          }}
          onLogout={async (): Promise<void> => {
            setIsHamburgerOpen(false);
            await handleLogout();
          }}
        />
      )}
    </View>
  );
}
