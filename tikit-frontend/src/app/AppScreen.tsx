import React, { useEffect } from 'react';
import { AppState } from './state/app.types';
import { MyCardSummary } from '@/types/mycard';
import { CardScanResultResponse } from '@/types/cardscan';
import { UserInfo } from '@/hooks/legacy/useAuth';

// 화면 컴포넌트들
import { MainLandingPage } from '@/pages/landing/MainLandingPage';
import { PasswordResetScreen } from '@/screens/auth/PasswordResetScreen';
import { SignupPage } from '@/pages/auth/SignupPage';
// import { CardDetail } from '@/screens/CardDetail';
import { CardDetail } from '@/screens/wallet/CardDetail';
// import { NFCExchangeInitiation } from '@/screens/NFCExchangeInitiation';
import { NFCExchangeInitiation } from '@/screens/exchange/NFCExchangeInitiation';
// import { BiometricTest } from '@/screens/BiometricTest';
import { BiometricTest } from '@/screens/profile/BiometricTest';
// import { NotificationFeed } from '@/screens/NotificationFeed';
import { NotificationFeed } from '@/screens/social/NotificationFeed';
// import MapView from '@/screens/MapView';
import MapView from '@/screens/map/MapView';

import { MyCardsCollection } from '@/screens/MyCardsCollection';
import { MyCardsPage } from '@/pages/cards/MyCardsPage';
import { ChatRoomScreen } from '@/screens/ChatRoomScreen';

// import { MyInfoScreen } from '@/screens/MyInfoScreen';
import { MyInfoScreen } from '@/screens/profile/MyInfoScreen';
import { FindIdScreen } from '@/screens/auth/FindIdScreen';

import { ContactsList } from '@/screens/home/ContactsList';
import ExchangeFlow from '@/components/ExchangeFlow';
import { CardDetailPage } from '@/pages/cards/CardDetailPage';
// import { MyCardsCollection } from '@/screens/wallet/MyCardsCollection';

// 아래는 검증 필요
import { ChatPage } from '@/screens/social/ChatPage';
import { ChatDetail } from '@/screens/social/ChatDetail';
// 아래는 incoming changes
import { AccountPage } from '@/components/sidebar/AccountPage';
import { NoticesPage } from '@/components/sidebar/NoticesPage';
import { SettingsPage } from '@/components/sidebar/SettingsPage';
import { UserGuidePage } from '@/components/sidebar/UserGuidePage';
import FindIdPwModal from '@/components/auth/FindIdPwModal';

interface AppScreenProps {
    state: AppState;
    dispatch: React.Dispatch<any>;
    isLoggedIn: boolean;
    userInfo: UserInfo | null;
    accessToken: string | null;
    cards: any[]; // TODO: WalletCardSummary로 업데이트 필요
    myCards: Partial<MyCardSummary>[];
    notifications: any[];
    // Handlers
    handleLogin: () => Promise<boolean>;
    handleNormalLogin: (email: string, password: string) => Promise<boolean>;
    handleSimpleLogin: () => Promise<boolean>;
    onScanComplete: (card: CardScanResultResponse) => void;
    onNewCardExchanged: (card: any) => void;
    onDeleteCard: (cardId: number) => void;
    onRestoreCard: (cardId: number) => void;
    onPermanentDelete: (cardId: number) => void;
    onDeleteMyCard: (index: number) => void;
    onUpdateCard: (card: any) => void;
    onCreateCard: (card: Partial<MyCardSummary>) => void;
    onNotificationClick: (notification: any) => void;
    onMarkAsRead: (id: number) => void;
    onMarkAllAsRead: () => void;
    onLoginSuccess: (accessToken?: string, refreshToken?: string, userData?: any) => Promise<void>;
    onRefreshMyCards: () => void;
    // incoming changes 검증 필요
    handleLogout: () => Promise<boolean>;
}

export const AppScreen: React.FC<AppScreenProps> = ({
    state,
    dispatch,
    isLoggedIn,
    userInfo,
    accessToken,
    cards,
    myCards,
    notifications,
    handleLogin,
    handleNormalLogin,
    handleSimpleLogin,
    handleLogout,
    onScanComplete,
    onNewCardExchanged,
    onDeleteCard,
    onRestoreCard,
    onPermanentDelete,
    onDeleteMyCard,
    onUpdateCard,
    onNotificationClick,
    onMarkAsRead,
    onMarkAllAsRead,
    onLoginSuccess,
    onRefreshMyCards,
}) => {
    const { screen, modal } = state;

    useEffect(() => {
        if (screen.currentView === 'exchange' && (!myCards || myCards.length === 0)) {
            onRefreshMyCards();
        }
    }, [screen.currentView, myCards?.length, onRefreshMyCards]);

    // 선택된 명함 상세보기
    if (screen.selectedCard) {
        return (
            <CardDetail
                card={screen.selectedCard}
                onBack={() => dispatch({ type: 'SELECT_CARD', card: null })}
                onUpdate={onUpdateCard}
            />
        );
    }

    // 로그인 전 랜딩 화면들
    if (!screen.hasStarted) {
        if (modal.type === 'PASSWORD_RESET') {
            return <PasswordResetScreen onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })} />;
        }
        if (modal.type === 'FIND_ID') {
            return (
                <FindIdPwModal
                    visible={modal.type === 'FIND_ID'}
                    onClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
                    onPasswordReset={() => dispatch({ type: 'OPEN_MODAL', modal: 'PASSWORD_RESET' })}
                />
            );
        }
        if (modal.type === 'SIGNUP') {
            return (
                <SignupPage
                    onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
                    onSignupSuccess={async () => {
                        dispatch({ type: 'OPEN_MODAL', modal: 'NONE' });
                    }}
                />
            );
        }
        return (
            <MainLandingPage
                onKakaoLogin={handleLogin}
                onNormalLogin={async (email, password) => {
                    const success = await handleNormalLogin(email, password);
                    if (success) {
                        dispatch({ type: 'START_APP' });
                    }
                }}
                onPasswordReset={() => dispatch({ type: 'OPEN_MODAL', modal: 'PASSWORD_RESET' })}
                onFindId={() => dispatch({ type: 'OPEN_MODAL', modal: 'FIND_ID' })}
                onSignup={() => dispatch({ type: 'OPEN_MODAL', modal: 'SIGNUP' })}
            />
        );
    }

    // 로그인 후 메인 화면들
    switch (screen.currentView) {
        case 'exchange':
            return (
                <ExchangeFlow
                    myCards={myCards}
                    // 🚨 [수정 포인트 1] string -> any 로 변경 (가장 안전한 방법)
                    onOpenScanner={(myCardId: any) =>
                        dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE', payload: { myCardId } })
                    }
                    // 🚨 [수정 포인트 2] 여기도 혹시 에러나면 any로 바꾸세요
                    onNavigateNFCExchange={(myCardId: any) =>
                        dispatch({ type: 'NAVIGATE', view: 'nfc_exchange', payload: { myCardId } })
                    }
                    onNewCardExchanged={onNewCardExchanged}
                    setSelectedCard={(card) => dispatch({ type: 'SELECT_CARD', card })}
                    setCurrentView={(view) => dispatch({ type: 'NAVIGATE', view })}
                    onSelectMyCard={(index) => dispatch({ type: 'SELECT_MY_CARD', card: myCards[index], index })}
                    myUserId={userInfo?.userId}
                    accessToken={accessToken || undefined}
                    onLogout={handleLogout}
                    onRefreshMyCards={onRefreshMyCards}
                />
            );

        case 'contacts':
            return (
                <ContactsList
                    cards={cards}
                    accessToken={accessToken || undefined}
                    onSelectCard={(card) => dispatch({ type: 'SELECT_CARD', card })}
                    onDeleteCard={onDeleteCard}
                    onRestoreCard={onRestoreCard}
                    onPermanentDelete={onPermanentDelete}
                    onOpenMap={() => dispatch({ type: 'NAVIGATE', view: 'map' })}
                    onScanCard={() => dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE' })}
                />
            );

        case 'mycards':
            return (
                <MyCardsPage
                    cards={myCards}
                    onClose={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })}
                    onCardPress={(cardId) => {
                        dispatch({ type: 'NAVIGATE', view: 'mycard_detail', payload: { cardId } });
                    }}
                    onCreateCard={() => dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' })}
                    accessToken={accessToken || null}
                />
            );

        case 'mycard_detail':
            return (
                <CardDetailPage
                    accessToken={accessToken}
                    cardId={screen.payload?.cardId || 0}
                    onBack={() => dispatch({ type: 'NAVIGATE', view: 'mycards' })}
                    onDeleted={() => {
                        onRefreshMyCards();
                        dispatch({ type: 'NAVIGATE', view: 'mycards' });
                    }}
                    onUpdated={() => {
                        onRefreshMyCards();
                    }}
                />
            );

        case 'map':
            return <MapView cards={cards} onCardPress={(card) => dispatch({ type: 'SELECT_CARD', card })} />;

        case 'notifications':
            return (
                <NotificationFeed
                    notifications={notifications}
                    onClose={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })}
                    onNotificationClick={onNotificationClick}
                    onMarkAsRead={onMarkAsRead}
                    onMarkAllAsRead={onMarkAllAsRead}
                />
            );

        case 'chat':
            // return <ChatRoomScreen route={{ params: { roomId: 0, partnerName: '채팅' } }} />;
            return (
                <ChatPage
                    myCardId={myCards[0]?.cardId || 0}
                    onSelectRoom={(roomId, partnerName) =>
                        dispatch({
                            type: 'NAVIGATE',
                            view: 'chat_detail',
                            payload: { roomId, roomName: partnerName, myCardId: myCards[0]?.cardId || 0 },
                        })
                    }
                />
            );

        case 'chat_detail':
            return (
                <ChatDetail
                    roomId={screen.payload?.roomId || 1}
                    roomName={screen.payload?.roomName || '알 수 없는 사용자'}
                    myCardId={screen.payload?.myCardId || myCards[0]?.cardId || 0}
                    onBack={() => dispatch({ type: 'NAVIGATE', view: 'chat' })}
                />
            );

        case 'biometric':
            return <BiometricTest />;

        case 'account':
            return <AccountPage onBack={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })} />;

        case 'notices':
            return <NoticesPage onBack={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })} />;

        case 'guide':
            return <UserGuidePage onBack={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })} />;

        case 'settings':
            return <SettingsPage onBack={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })} />;

        case 'nfc_exchange':
            const nfcExchangePayload = state.modal.payload;
            const myCardId = nfcExchangePayload?.myCardId;
            return (
                <NFCExchangeInitiation
                    myCardId={myCardId || (myCards[0] as any)?.id}
                    myCards={myCards}
                    onCancel={() => dispatch({ type: 'NAVIGATE', view: 'exchange' })}
                    onSuccess={(card) => {
                        onNewCardExchanged(card);
                        dispatch({ type: 'NAVIGATE', view: 'contacts' });
                    }}
                    accessToken={accessToken}
                />
            );

        default:
            return null;
    }
};
