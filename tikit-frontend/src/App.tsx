import React, { useReducer, useEffect, useState } from 'react';
import { View, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BusinessCard } from './types/index';
import { mockCards } from '@/data/mockData';

// State & Handlers
import { appReducer, initialState } from '@/app/state/app.reducer';
import { useAppHandlers } from '@/app/useAppHandlers';

// UI Components
import { AppScreen } from '@/app/AppScreen';
import { AppModals } from '@/app/AppModals';
import HamburgerMenu from '@/components/layout/HamburgerMenu';
import { BottomNav } from '@/components/layout/BottomNav';
import { SplashScreen } from '@/screens/auth/SplashScreen';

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

  // 🚨 [수정됨] 가짜 데이터 주입 코드 삭제함!
  // 이제 진짜 DB 데이터와 로그인 상태에만 반응합니다.

  // 명함 자동 업데이트 (로그인 시)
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
          handleLogout={handleLogout}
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

      {/* 햄버거 메뉴 */}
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
          onOpenUserGuide={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'USER_GUIDE' });
          }}
          onOpenSettings={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'SETTINGS' });
          }}
          onOpenAccount={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'ACCOUNT' });
          }}
          onOpenNotices={() => {
            setIsHamburgerOpen(false);
            dispatch({ type: 'OPEN_MODAL', modal: 'NOTICES' });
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