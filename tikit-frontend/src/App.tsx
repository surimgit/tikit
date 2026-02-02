// FCM 토큰 관련 코드 이후 Hooks 및 컴포넌트 임포트 하는 방식으로 변경하기

import React, { useReducer, useEffect, useState, useRef } from 'react';
import { View, StatusBar } from 'react-native';
import messaging from '@react-native-firebase/messaging';
import { getUniqueId } from 'react-native-device-info';
// import AsyncStorage from '@react-native-async-storage/async-storage';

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
import { useKakaoAuth } from '@/hooks/legacy/useKakaoAuth';
import { useNotifications } from '@/hooks/legacy/useNotifications';
import { useFCMMessaging } from '@/hooks/legacy/useFCMMessaging';
import { useStompMessaging } from '@/hooks/legacy/useStompMessaging';
import { useMyCards } from '@/hooks/legacy/useMyCards';
import { useWalletCards } from '@/hooks/legacy/useWalletCards';
import { useLoginHandler } from '@/hooks/legacy/useLoginHandler';
import { useLogoutHandler } from '@/hooks/legacy/useLogoutHandler';
import { appStyles } from '@/styles/app.styles';

const styles = appStyles;

export default function App() {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // 중복 알림 제거를 위한 최근 처리 알림 추적
  const lastProcessedNotificationRef = useRef<{
    type: string;
    cardId?: number;
    timestamp: number;
  } | null>(null);

  // Hooks
  const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, registerFCMToken } = useKakaoAuth();
  const { myCards, setMyCards, setMainCard, loadMyCards, isLoading: isLoadingMyCards } = useMyCards(isLoggedIn, accessToken);
  const { walletCards, setWalletCards, loading: walletLoading, refresh: refreshWallet } = useWalletCards(isLoggedIn, accessToken);
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);

  // // Hooks
  // const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn } = useKakaoAuth();
  // const { myCards, setMyCards, setMainCard, updateAllCardsWithData } = useMyCards(isLoggedIn, accessToken);
  const { notifications, markAsRead, markAllAsRead, unreadCount, deleteAll, refresh } = useNotifications(undefined, { isLoggedIn, accessToken });
  
  // 중복 알림 확인 함수
  const isDuplicate = (type: string, cardId?: number): boolean => {
    if (!lastProcessedNotificationRef.current) return false;
    
    const now = Date.now();
    const timeDiff = now - lastProcessedNotificationRef.current.timestamp;
    const same = 
      lastProcessedNotificationRef.current.type === type &&
      lastProcessedNotificationRef.current.cardId === cardId;
    
    // 1초 이내에 같은 타입의 같은 카드 알림이 들어오면 중복으로 간주
    return same && timeDiff < 1000;
  };

  // 알림 처리 기록
  const recordNotification = (type: string, cardId?: number): void => {
    lastProcessedNotificationRef.current = {
      type,
      cardId,
      timestamp: Date.now(),
    };
    console.log('[App] 알림 처리 기록:', { type, cardId, timestamp: Date.now() });
  };

  const handleCardReceived = (card: any): void => {
    dispatch({ type: 'SELECT_CARD', card });
    dispatch({ type: 'NAVIGATE', view: 'contacts' });
    dispatch({ type: 'CLOSE_MODAL' });
  };
  
  // FCM 메시지 리스너 - 명함 교환 알림 자동 처리
  useFCMMessaging(walletCards, setWalletCards, {
    isLoggedIn,
    accessToken,
    isDuplicate,
    recordNotification,
    onCardReceived: handleCardReceived,
  });
  
  // STOMP 메시지 리스너 - WS 실시간 알림 처리 + wallet sync
  useStompMessaging(setWalletCards, {
    isLoggedIn,
    accessToken,
    isDuplicate,
    recordNotification,
    onNotificationReceived: (notification) => {
      console.log(
        `[알림] ${notification.type}`,
        `${notification.title || ''}\n${notification.message || ''}\n관련: ${notification.relatedUrl || ''}`.trim()
      );
    },
  });

  // Handlers
  const { handleScanComplete, handleCreateCard, handleViewChange, handleUpdateCard, handleNotificationClick, handleLoginSuccess, handleRefreshMyInfo, handleDeleteCard, handleRestoreCard, handlePermanentDelete, handleDeleteMyCard } = useAppHandlers({
    state, dispatch, cards: walletCards, setCards: setWalletCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, notifications, markAsRead, markAllAsRead,
  });

  const handleCompleteNFCExchange = (): void => {
    dispatch({ type: 'CLOSE_MODAL' });
  };

  // Sync login state
  useLoginHandler({ isLoggedIn, state, dispatch });

  // Sync logout state
  useLogoutHandler({ isLoggedIn, state, dispatch });

  // App 시작 (로드 완료 시)
  useEffect(() => {
    if (!state.screen.hasStarted) {
      dispatch({ type: 'START_APP' });
    }
  }, []);

  // FCM 토큰 초기화 (로그인 후)
  useEffect(() => {
    if (!isLoggedIn || !accessToken) {
      console.log('[FCM] 로그인되지 않음 또는 토큰 없음');
      return;
    }

    const initFCM = async () => {
      try {
        console.log('[FCM] 초기화 시작');

        // 1. FCM 권한 요청
        console.log('[FCM] 권한 요청 중...');
        const authStatus = await messaging().requestPermission();
        console.log('[FCM] 권한 상태:', authStatus);

        // 2. FCM 토큰 획득
        console.log('[FCM] 토큰 획득 중...');
        const fcmToken = await messaging().getToken();
        console.log('[FCM] 토큰 획득 완료:', fcmToken);

        if (!fcmToken) {
          console.warn('[FCM] 토큰 획득 실패 - 토큰이 null');
          return;
        }

        // 3. 백엔드에 등록
        const deviceId = await getUniqueId();
        console.log('[FCM] 디바이스 ID:', deviceId);
        console.log('[FCM] 백엔드에 등록 중...');
        
        await registerFCMToken(fcmToken, 'ANDROID', deviceId);
        console.log('[FCM] ✅ 백엔드 등록 완료');
      } catch (error) {
        console.error('[FCM] ❌ 초기화 실패:', error);
        // 에러가 발생해도 앱은 계속 실행되도록 함
      }
    };

    initFCM();
  }, [isLoggedIn, accessToken]);

  // FCM 토큰 갱신 리스너 (로그인 상태에서만)
  useEffect(() => {
    if (!isLoggedIn || !accessToken) return;

    const unsub = messaging().onTokenRefresh(async (newToken) => {
      try {
        console.log('[FCM] 🔄 토큰 갱신 감지:', newToken);

        if (!newToken) return;

        const deviceId = await getUniqueId();
        console.log('[FCM] 디바이스 ID(갱신):', deviceId);

        await registerFCMToken(newToken, 'ANDROID', deviceId);
        console.log('[FCM] ✅ 갱신 토큰 백엔드 재등록 완료');
      } catch (e) {
        console.error('[FCM] ❌ 토큰 갱신 처리 실패:', e);
      }
    });

    return () => {
      unsub();
    };
  }, [isLoggedIn, accessToken, registerFCMToken]);

  // // 🚨 [수정됨] 가짜 데이터 주입 코드 삭제함!
  // // 이제 진짜 DB 데이터와 로그인 상태에만 반응합니다.

  // // 명함 자동 업데이트 (로그인 시)
  // useEffect(() => {
  //   const checkAndUpdateCards = async () => {
  //     try {
  //       const hasUpdated = await AsyncStorage.getItem('cardsUpdated');
        
  //       if (isLoggedIn && accessToken && myCards.length === 4 && !hasUpdated) {
  //         console.log('🔥 명함 자동 업데이트 시작...');
  //         await updateAllCardsWithData(accessToken);
  //         await AsyncStorage.setItem('cardsUpdated', 'true');
  //       }
  //     } catch (error) {
  //       console.error('❌ 명함 업데이트 확인 실패:', error);
  //     }
  //   };

  //   checkAndUpdateCards();
  // }, [isLoggedIn, accessToken, myCards.length]);

  // // 스플래시 화면 표시
  // if (showSplash) {
  //   return <SplashScreen onComplete={() => setShowSplash(false)} />;
  // }

  // 로그인 후 명함 로딩 중일 때 로딩 화면 표시
  if (isLoggedIn && isLoadingMyCards && myCards.length === 0) {
    return (
      <View style={styles.container}>
        <SplashScreen onComplete={() => {}} />
      </View>
    );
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
          userInfo={userInfo}
          accessToken={accessToken}
          cards={walletCards}
          myCards={myCards}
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
    </View>
  );
}