// FCM 토큰 관련 코드 이후 Hooks 및 컴포넌트 임포트 하는 방식으로 변경하기

import React, { useReducer, useState } from 'react';
import { View, StatusBar } from 'react-native';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// State & Handlers
import { appReducer, initialState } from '@/app/state/app.reducer';
import { useAppHandlers } from '@/app/useAppHandlers';
import { useNotificationFlow } from '@/app/useNotificationFlow';
import { useAppNavigation } from '@/app/useAppNavigation';
import { useHamburgerMenu } from '@/app/useHamburgerMenu';
import { useAppProfile } from '@/app/useAppProfile';
import { useAppViewModel } from '@/app/useAppViewModel';
import { useAppHeader } from '@/app/useAppHeader';

// UI Components
import { AppScreen } from '@/app/AppScreen';
import { AppModals } from '@/app/AppModals';
import HamburgerMenu from '@/components/layout/HamburgerMenu';
import { BottomNav } from '@/components/layout/BottomNav';
import { GlobalHeader } from '@/components/layout/GlobalHeader';
import { SplashScreen } from '@/screens/auth/SplashScreen';

// Hooks
import { useAuth } from '@/hooks/useAuth';
import { useMyCards } from '@/hooks/useMyCards';
import { useMyPasses } from './hooks/usePass';
import { useWalletCards } from '@/hooks/useWalletCards';
import { useLoginHandler } from '@/hooks/useLoginHandler';
import { useLogoutHandler } from '@/hooks/useLogoutHandler';
import { initializeKakaoSDK } from '@react-native-kakao/core';
import { appStyles } from '@/styles/components/app.styles';
import { toastConfig } from '@/config/toastConfig';
import Toast from 'react-native-toast-message';

// Initialize Kakao SDK
initializeKakaoSDK('YOUR_KAKAO_SDK_KEY');

const styles = appStyles;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [showSplash, setShowSplash] = useState(true);
  
  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, registerFCMToken } = useAuth();
  const { myCards, setMyCards, setMainCard, loadMyCards, isLoading: isLoadingMyCards } = useMyCards(isLoggedIn, accessToken);
  const { myPasses, loadMyPasses } = useMyPasses(isLoggedIn, accessToken);
  const { walletCards, setWalletCards, refresh: refreshWallet } = useWalletCards(isLoggedIn, accessToken);
  const {
    activeTab,
    setActiveTab,
    activeCardIndex,
    setActiveCardIndex,
    showAppChrome,
    currentCardType,
  } = useAppHeader({
    hasStarted: state.screen.hasStarted,
    currentView: state.screen.currentView,
    myCards,
  });
  const { handleCardReceived } = useAppNavigation({ state, dispatch });
  const {
    isHamburgerOpen,
    openHamburger,
    closeHamburger,
    openModal,
    navigateTo,
    openScanner,
    onLogout: handleHamburgerLogout,
  } = useHamburgerMenu({ dispatch, handleLogout });
  const { onPassRefresh, handleProfileUpdated } = useAppProfile({
    isLoggedIn,
    accessToken,
    userId: userInfo?.userId,
    loadMyInfo,
    setUserInfo,
    loadMyPasses,
  });
  
  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll } = useNotificationFlow({
    isLoggedIn,
    accessToken,
    walletCards,
    setWalletCards,
    onCardReceived: handleCardReceived,
    registerFCMToken,
    onPassRefresh,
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

  const handleCompleteNFCExchange = (): void => {
    dispatch({ type: 'CLOSE_MODAL' });
  };
  
  // Sync login state
  useLoginHandler({ isLoggedIn, state, dispatch });
  
  // Sync logout state
  useLogoutHandler({ isLoggedIn, state, dispatch });

  const { appScreenProps, appModalsProps, onViewChange } = useAppViewModel({
    state,
    dispatch,
    isLoggedIn,
    userInfo,
    accessToken,
    walletCards,
    myCards,
    myPasses,
    notifications,
    activeTab,
    activeCardIndex,
    setActiveCardIndex,
    loadMyCards,
    setWalletCards,
    refreshWallet,
    setMainCard,
    setMyCards,
    isRefreshingMyInfo: state.isRefreshingMyInfo,
    handleLogin,
    handleNormalLogin,
    handleSimpleLogin,
    handleLogout,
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
    handleProfileUpdated,
    markAsRead,
    markAllAsRead,
    deleteAll,
    handleCompleteNFCExchange,
    unreadCount,
  });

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
      {showAppChrome && (
        <GlobalHeader
        key={`header-${activeCardIndex}`} // Force re-render on card swipe
        currentView={state.screen.currentView}
          onHamburgerPress={openHamburger}
          onNotificationPress={() => {
            dispatch({ type: 'OPEN_MODAL', modal: 'NOTIFICATIONS' });
          }}
          unreadCount={unreadCount}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          currentCardType={currentCardType}
        />
      )}

      {/* 메인 콘텐츠 영역 */}
      <View style={styles.mainContent}>
        <AppScreen {...appScreenProps} />
      </View>

      {showAppChrome && (
        <BottomNav currentView={state.screen.currentView} onViewChange={onViewChange} />
      )}

      <AppModals {...appModalsProps} />

      {/* 햄버거 메뉴 */}
      {isHamburgerOpen && (
        <HamburgerMenu
          isLoggedIn={isLoggedIn}
          userInfo={userInfo}
          unreadCount={unreadCount}
          isOpen={isHamburgerOpen}
          onClose={closeHamburger}
          onOpenNotifications={() => openModal('NOTIFICATIONS')}
          onOpenMyInfo={() => openModal('MY_INFO')}
          onOpenMyCards={() => navigateTo('mycards')}
          onOpenScanner={openScanner}
          onOpenUserGuide={() => openModal('USER_GUIDE')}
          onOpenSettings={() => openModal('SETTINGS')}
          onOpenAccount={() => openModal('ACCOUNT')}
          onOpenNotices={() => openModal('NOTICES')}
          onLogout={handleHamburgerLogout}
        />
      )}
      <Toast config={toastConfig} />

    </View>
  );
}
