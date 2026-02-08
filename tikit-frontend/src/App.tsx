// FCM 토큰 관련 코드 이후 Hooks 및 컴포넌트 임포트 하는 방식으로 변경하기

import React, { useReducer, useEffect, useRef, useState } from 'react';
import { View, StatusBar, BackHandler } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// State & Handlers
import { appReducer, initialState } from '@/app/state/app.reducer';
import { useAppHandlers } from '@/app/useAppHandlers';
import { useNotificationFlow } from '@/app/useNotificationFlow';


// UI Components
import { AppScreen } from '@/app/AppScreen';
import { AppModals } from '@/app/AppModals';
import HamburgerMenu from '@/components/layout/HamburgerMenu';
import { BottomNav } from '@/components/layout/BottomNav';
import { GlobalHeader } from '@/components/layout/GlobalHeader';
import { SplashScreen } from '@/screens/auth/SplashScreen';

// Hooks
import { useAuth } from '@/hooks/legacy/useAuth';
import { useMyCards } from '@/hooks/legacy/useMyCards';
import { useMyPasses } from './hooks/legacy/usePass';
import { useWalletCards } from '@/hooks/legacy/useWalletCards';
import { useLoginHandler } from '@/hooks/legacy/useLoginHandler';
import { useLogoutHandler } from '@/hooks/legacy/useLogoutHandler';
import { initializeKakaoSDK } from '@react-native-kakao/core';
import { appStyles } from '@/styles/components/app.styles';

// Initialize Kakao SDK
initializeKakaoSDK('40e324718f1442e99f2637b1388645ae');

// test
import { NativeModules, Platform } from "react-native";


const styles = appStyles;
import { toastConfig } from '@/config/toastConfig';
import Toast from 'react-native-toast-message';



export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [showSplash, setShowSplash] = useState(true);
  
  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, registerFCMToken } = useAuth();
  const { myCards, setMyCards, setMainCard, loadMyCards, isLoading: isLoadingMyCards } = useMyCards(isLoggedIn, accessToken);
  const { myPasses, setMyPasses, isLoading: isLoadingMyPasses, loadMyPasses } = useMyPasses(isLoggedIn, accessToken);
  const { walletCards, setWalletCards, loading: walletLoading, refresh: refreshWallet } = useWalletCards(isLoggedIn, accessToken);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'card' | 'pass'>('card');
  const [activeCardIndex, setActiveCardIndex] = useState(0); // 명함/출입증 토글 색상 동기화용
  const currentViewRef = useRef(state.screen.currentView);
  const lastExchangeViewAtRef = useRef(0);
  const viewHistoryRef = useRef([state.screen.currentView]);
  useEffect(() => {
    currentViewRef.current = state.screen.currentView;
    const history = viewHistoryRef.current;
    const last = history[history.length - 1];
    if (last !== state.screen.currentView) {
      history.push(state.screen.currentView);
    }
    if (state.screen.currentView === 'exchange' || state.screen.currentView === 'nfc_exchange') {
      lastExchangeViewAtRef.current = Date.now();
    }
  }, [state.screen.currentView]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      // 1) Close any open modal first
      if (state.modal.type && state.modal.type !== 'NONE') {
        dispatch({ type: 'CLOSE_MODAL' });
        return true;
      }

      // 2) Deselect selected cards if present
      if (state.screen.selectedCard) {
        dispatch({ type: 'SELECT_CARD', card: null });
        return true;
      }
      if (state.screen.selectedMyCard) {
        dispatch({ type: 'DESELECT_MY_CARD' });
        return true;
      }

      // 3) Navigate back in view history if possible
      const history = viewHistoryRef.current;
      if (history.length > 1) {
        history.pop();
        const prev = history[history.length - 1];
        dispatch({ type: 'NAVIGATE', view: prev });
        return true;
      }

      // 4) Allow default behavior (exit app)
      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [state.modal.type, state.screen.selectedCard, state.screen.selectedMyCard, state.screen.currentView, dispatch]);
  
  const handleCardReceived = (card: any): void => {
    // [중요] 교환 화면(exchange)이나 NFC 교환 화면(nfc_exchange)에 있을 때는
    // ExchangeFlow 컴포넌트가 애니메이션 후 직접 이동 처리를 하므로,
    // 여기서 자동으로 이동시키지 않도록 예외 처리함.
    if (
      currentViewRef.current === 'exchange' ||
      currentViewRef.current === 'nfc_exchange' ||
      Date.now() - lastExchangeViewAtRef.current < 3000
    ) {
      console.log('[App] 교환 진행 중이므로 자동 이동 방지');
      return;
    }

    dispatch({ type: 'SELECT_CARD', card });
    dispatch({ type: 'NAVIGATE', view: 'contacts' });
    dispatch({ type: 'CLOSE_MODAL' });
  };
  
  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll, refresh } = useNotificationFlow({
    isLoggedIn,
    accessToken,
    walletCards,
    setWalletCards,
    onCardReceived: handleCardReceived,
    registerFCMToken,
    onPassRefresh: () => {
      if (!accessToken || !userInfo?.userId) return;
      loadMyPasses(accessToken, userInfo.userId);
    },
  });
  
  // Handlers
  const {
    handleScanComplete,
    handleCreateCard,
    handleViewChange,
    handleUpdateCard,
    handleNotificationClick,
    handleLoginSuccess,
    handleRefreshMyInfo,
    handleDeleteCard,
    handleRestoreCard,
    handlePermanentDelete,
    handleDeleteMyCard,
  } = useAppHandlers({
    state,
    dispatch,
    cards: walletCards,
    setCards: setWalletCards,
    myCards,
    setMyCards,
    accessToken,
    setMainCard,
    loadMyInfo,
    setAccessToken,
    setRefreshToken,
    setUserInfo,
    setIsLoggedIn,
    handleLogin,
    handleNormalLogin,
    handleSimpleLogin,
    handleLogout,
    notifications,
    markAsRead,
    markAllAsRead,
  });

  const handleProfileUpdated = async (nextUserInfo: any) => {
    if (accessToken) {
      try {
        await loadMyInfo(accessToken);
        return;
      } catch (e) {
        console.warn('[App] 프로필 갱신 실패, fallback to local update:', e);
      }
    }
    if (nextUserInfo) {
      setUserInfo(nextUserInfo);
    }
  };
  
  const handleCompleteNFCExchange = (): void => {
    dispatch({ type: 'CLOSE_MODAL' });
  };
  
  // Sync login state
  useLoginHandler({ isLoggedIn, state, dispatch });
  
  // Sync logout state
  useLogoutHandler({ isLoggedIn, state, dispatch });
  
  const Hce = NativeModules.HceModule;
  // App 시작 (로드 완료 시) - useLoginHandler에서 처리하므로 자동 시작 제거
  // useEffect(() => {
    //     if (!state.screen.hasStarted) {
      //         dispatch({ type: 'START_APP' });
      //     }
      // }, []);
      
      // 로그인 시 출입증 목록 로드
      useEffect(() => {
        if (!isLoggedIn || !accessToken || !userInfo?.userId) return;
        loadMyPasses(accessToken, userInfo.userId);
      }, [isLoggedIn, accessToken, userInfo?.userId, loadMyPasses]);
      



      // 스플래시 화면 표시
      if (showSplash) {
        return <SplashScreen onComplete={() => setShowSplash(false)} />;
      }
      
      // 로그인 후 명함 로딩 중일 때 로딩 화면 표시
      if (isLoggedIn && isLoadingMyCards && myCards.length === 0) {
        return (
          <View style={styles.container}>
        <SplashScreen onComplete={() => { }} />
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* 고정 헤더 */}
      {state.screen.hasStarted && state.screen.currentView !== 'chat_detail' && state.screen.currentView !== 'invite_user' && (
        <GlobalHeader
        key={`header-${activeCardIndex}`} // Force re-render on card swipe
        currentView={state.screen.currentView}
          onHamburgerPress={() => setIsHamburgerOpen(true)}
          onNotificationPress={() => {
            dispatch({ type: 'OPEN_MODAL', modal: 'NOTIFICATIONS' });
          }}
          unreadCount={unreadCount}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          currentCardType={myCards[activeCardIndex]?.designTemplate ?? myCards[activeCardIndex]?.cardType}
        />
      )}

      {/* 메인 콘텐츠 영역 */}
      <View style={styles.mainContent}>
          <AppScreen
          state={state}
          dispatch={dispatch}
          isLoggedIn={isLoggedIn}
          userInfo={userInfo}
          accessToken={accessToken}
          cards={walletCards}
          myCards={myCards}
          myPasses={myPasses}
          notifications={notifications}
          handleLogin={handleLogin}
          handleNormalLogin={handleNormalLogin}
          handleSimpleLogin={handleSimpleLogin}
          handleLogout={handleLogout}
          onScanComplete={handleScanComplete}
          onNewCardExchanged={(card) => {
            setWalletCards([card, ...walletCards]);
            refreshWallet(); // 서버에서 최신 데이터 동기화
          }}
          onDeleteCard={handleDeleteCard}
          onRestoreCard={handleRestoreCard}
          onPermanentDelete={handlePermanentDelete}
          onDeleteMyCard={handleDeleteMyCard}
          onUpdateCard={handleUpdateCard}
          onCreateCard={handleCreateCard}
          onNotificationClick={handleNotificationClick}
          onMarkAsRead={(id: number) => markAsRead(id)}
          onMarkAllAsRead={markAllAsRead}
          onLoginSuccess={handleLoginSuccess}
          onRefreshMyCards={() => {
            if (accessToken) {
              loadMyCards(accessToken);
            }
          }}
          onProfileUpdated={handleProfileUpdated}
          activeTab={activeTab}
          onActiveCardIndexChange={setActiveCardIndex}
          activeCardIndex={activeCardIndex}
        />
      </View>

      {state.screen.hasStarted && state.screen.currentView !== 'chat_detail' && state.screen.currentView !== 'invite_user' && (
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
        onProfileUpdated={handleProfileUpdated}
        isRefreshingMyInfo={state.isRefreshingMyInfo}
        onScanComplete={handleScanComplete}
        onCreateCard={handleCreateCard}
        onSetMainCard={(id: number) => setMainCard(id, accessToken!)}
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
      <Toast config={toastConfig} />

    </View>
  );
}
