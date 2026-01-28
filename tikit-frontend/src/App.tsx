import React, { useReducer, useEffect, useState } from 'react';
import { View, StatusBar } from 'react-native';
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

// Hooks
import { useKakaoAuth } from '@/hooks/useKakaoAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useFCMMessaging } from '@/hooks/useFCMMessaging';
import { useStompMessaging } from '@/hooks/useStompMessaging';
import { useMyCards } from '@/hooks/useMyCards';
import { useLoginHandler } from '@/hooks/useLoginHandler';
import { useLogoutHandler } from '@/hooks/useLogoutHandler';
import { appStyles } from '@/styles/app.styles';

const styles = appStyles;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [cards, setCards] = useState<BusinessCard[]>(mockCards);

  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn } = useKakaoAuth();
  const { myCards, setMyCards, setMainCard } = useMyCards(isLoggedIn, accessToken);
  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll, refresh } = useNotifications(undefined, { isLoggedIn, accessToken });
  
  // FCM 메시지 리스너 - 명함 교환 알림 자동 처리
  useFCMMessaging(cards, setCards, { isLoggedIn, accessToken });
  
  // STOMP 메시지 리스너 - WS 실시간 알림 처리 + wallet sync
  useStompMessaging(setCards, { isLoggedIn, accessToken });

  // Handlers
  const { handleScanComplete, handleCreateCard, handleViewChange, handleUpdateCard, handleNotificationClick, handleLoginSuccess, handleRefreshMyInfo, handleDeleteCard, handleRestoreCard, handlePermanentDelete, handleDeleteMyCard } = useAppHandlers({
    state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, notifications, markAsRead, markAllAsRead,
  });

  // Sync login state
  useLoginHandler({ isLoggedIn, state, dispatch });

  // Sync logout state
  useLogoutHandler({ isLoggedIn, state, dispatch });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={styles.mainContent}>
        {state.screen.hasStarted && state.screen.currentView !== 'chat' && (
          <HamburgerMenu
            isLoggedIn={isLoggedIn}
            userInfo={userInfo}
            unreadCount={unreadCount}
            onOpenNotifications={() => dispatch({ type: 'OPEN_MODAL', modal: 'NOTIFICATIONS' })}
            onOpenMyInfo={() => dispatch({ type: 'OPEN_MODAL', modal: 'MY_INFO' })}
            onOpenMyCards={() => dispatch({ type: 'NAVIGATE', view: 'mycards' })}
            onLogout={async (): Promise<void> => { await handleLogout(); }}
          />
        )}

        <AppScreen
          state={state}
          dispatch={dispatch}
          isLoggedIn={isLoggedIn}
          cards={cards}
          myCards={myCards}
          notifications={notifications}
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
      />
    </View>
  );
}
