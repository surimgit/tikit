// FCM 토큰 관련 코드 이후 Hooks 및 컴포넌트 임포트 하는 방식으로 변경하기

import React, { useReducer, useEffect, useState } from 'react';
import { View, StatusBar } from 'react-native';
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
import { SplashScreen } from '@/screens/auth/SplashScreen';

// Hooks
import { useAuth } from '@/hooks/legacy/useAuth';
import { useMyCards } from '@/hooks/legacy/useMyCards';
import { useWalletCards } from '@/hooks/legacy/useWalletCards';
import { useLoginHandler } from '@/hooks/legacy/useLoginHandler';
import { useLogoutHandler } from '@/hooks/legacy/useLogoutHandler';
import { appStyles } from '@/styles/app.styles';

const styles = appStyles;

export default function App() {
    const [state, dispatch] = useReducer(appReducer, initialState);

    // Hooks
    const {
        isLoggedIn,
        userInfo,
        accessToken,
        handleLogin,
        handleSimpleLogin,
        handleNormalLogin,
        handleLogout,
        loadMyInfo,
        setAccessToken,
        setRefreshToken,
        setUserInfo,
        setIsLoggedIn,
        registerFCMToken,
    } = useAuth();
    const {
        myCards,
        setMyCards,
        setMainCard,
        loadMyCards,
        isLoading: isLoadingMyCards,
    } = useMyCards(isLoggedIn, accessToken);
    const {
        walletCards,
        setWalletCards,
        loading: walletLoading,
        refresh: refreshWallet,
    } = useWalletCards(isLoggedIn, accessToken);
    const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);

    // // Hooks
    // const { isLoggedIn, userInfo, accessToken, handleLogin, handleSimpleLogin, handleNormalLogin, handleLogout, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn } = useKakaoAuth();
    // const { myCards, setMyCards, setMainCard, updateAllCardsWithData } = useMyCards(isLoggedIn, accessToken);
    const handleCardReceived = (card: any): void => {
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

    // App 시작 (로드 완료 시)
    useEffect(() => {
        if (!state.screen.hasStarted) {
            dispatch({ type: 'START_APP' });
        }
    }, []);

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

            {state.screen.hasStarted && state.screen.currentView !== 'chat_detail' && (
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
