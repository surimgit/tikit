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
import { useMyCards } from '@/hooks/useMyCards';
import { appStyles } from '@/styles/app.styles';

const styles = appStyles;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [cards, setCards] = useState<BusinessCard[]>(mockCards);

  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn } = useKakaoAuth();
  const { myCards, setMyCards, setMainCard } = useMyCards(isLoggedIn, accessToken);
  const { notifications, markAsRead, markAllAsRead, unreadCount } = useNotifications([
    {
      id: '1',
      type: 'card_updated',
      title: '강다혜님이 명함을 수정했습니다',
      message: '직책과 이메일 정보가 변경되었습니다.',
      cardId: '1',
      cardName: '김민수',
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      isRead: false,
      changeDetails: [
        { field: '직책', oldValue: 'Software Engineer', newValue: 'Senior Software Engineer' },
        { field: '이메일', oldValue: 'minsu.kim@techcorp.kr', newValue: 'minsu.kim@techcorp.co.kr' }
      ]
    },
  ]);

  // Handlers
  const { handleScanComplete, handleCreateCard, handleViewChange, handleUpdateCard, handleNotificationClick, handleLoginSuccess, handleRefreshMyInfo, handleDeleteCard, handleRestoreCard, handlePermanentDelete, handleDeleteMyCard } = useAppHandlers({
    state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, notifications, markAsRead, markAllAsRead,
  });

  // Sync login state
  useEffect(() => {
    if (isLoggedIn && !state.screen.hasStarted) {
      console.log('🚀 START_APP 디스패치');
      dispatch({ type: 'START_APP' });
    }
  }, [isLoggedIn, state.screen.hasStarted]);

  // 디버그: myCards 업데이트 감시
  useEffect(() => {
    console.log('📋 App.tsx myCards 업데이트됨:', JSON.stringify(myCards, null, 2));
  }, [myCards]);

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
            onLogin={async (): Promise<void> => { await handleLogin(); }}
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
        onRefreshMyInfo={handleRefreshMyInfo}
        onDeleteMyCard={handleDeleteMyCard}
      />
    </View>
  );
}
