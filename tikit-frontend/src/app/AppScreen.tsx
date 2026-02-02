import React from 'react';
import { AppState } from './state/app.types';
import { MyCardSummary } from '@/types/mycard';
import { CardScanResultResponse } from '@/types/cardscan';
import { UserInfo } from '@/hooks/legacy/useKakaoAuth';

// 화면 컴포넌트들
import { MainLandingPage } from '@/pages/landing/MainLandingPage';
import { CardDetail } from '@/screens/CardDetail';
import { NotificationFeed } from '@/screens/NotificationFeed';
import MapView from '@/screens/MapView';
import { MyCardsCollection } from '@/screens/MyCardsCollection';
import { ChatRoomScreen } from '@/screens/ChatRoomScreen';
import { ChatRoomListScreen } from '@/screens/ChatRoomListScreen';
import { BiometricTest } from '@/screens/BiometricTest';
import { PasswordResetScreen } from '@/screens/PasswordResetScreen';
import { SignupScreen } from '@/screens/SignupScreen';
import { MyInfoScreen } from '@/screens/MyInfoScreen';
import { FindIdScreen } from '@/screens/FindIdScreen';
import { MainLanding } from '@/screens/MainLanding';
import { NFCExchangeInitiation } from '@/screens/NFCExchangeInitiation';

// 컴포넌트들
import ExchangeFlow from '@/components/ExchangeFlow';
import { ContactsList } from '@/components/ContactsList';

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
}) => {
    const { screen, modal } = state;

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
            return <FindIdScreen onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })} />;
        }
        if (modal.type === 'SIGNUP') {
            return (
                <SignupScreen
                    onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
                    onSignupSuccess={onLoginSuccess}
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
                    onOpenScanner={(myCardId) =>
                        dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE', payload: { myCardId } })
                    }
                    onNavigateNFCExchange={(myCardId) =>
                        dispatch({ type: 'NAVIGATE', view: 'nfc_exchange', payload: { myCardId } })
                    }
                    onNewCardExchanged={onNewCardExchanged}
                    setSelectedCard={(card) => dispatch({ type: 'SELECT_CARD', card })}
                    setCurrentView={(view) => dispatch({ type: 'NAVIGATE', view })}
                    onSelectMyCard={(index) => dispatch({ type: 'SELECT_MY_CARD', card: myCards[index], index })}
                    myUserId={userInfo?.userId}
                    accessToken={accessToken || undefined}
                />
            );

        case 'contacts':
            return (
                <ContactsList
                    cards={cards}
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
                <MyCardsCollection
                    myCards={myCards}
                    onAddCard={() => dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' })}
                    onEditCard={() => {}}
                    onDeleteCard={onDeleteMyCard}
                    onViewCard={(index) => {
                        // 1. 먼저 선택된 명함 저장
                        dispatch({ type: 'SELECT_MY_CARD', card: myCards[index], index });
                        // 2. 그다음 모달 열기 (이미 위에서 modal.type = 'MYCARD_DETAIL'로 설정됨)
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
            // 파라미터에서 정보 꺼내야됨
            const chatParams = screen.params || {};
            const activeRoomId = chatParams.roomId;
            const activePartnerName = chatParams.partnerName;

            // 내 카드 ID
            const activeMyCard = chatParams.myCardId || myCards[0]?.cardId || 0;

            if (activeRoomId) {
                return (
                    <ChatRoomScreen
                        route={{
                            params: {
                                roomId: activeRoomId,
                                partnerName: activePartnerName,
                                myCardId: activeMyCard,
                            },
                        }}
                        onBack={() => dispatch({ type: 'NAVIGATE', view: 'chat', params: {} })}
                    />
                );
            }

            return (
                <ChatRoomListScreen
                    myCardId={activeMyCard}
                    onEnterRoom={(roomId, partnerName) => {
                        dispatch({
                            type: 'NAVIGATE',
                            view: 'chat',
                            params: {
                                roomId,
                                partnerName,
                                myCardId: activeMyCard,
                            },
                        });
                    }}
                />
            );

        case 'chat_list':
            return (
                <ChatRoomListScreen
                    myCardId={myCards[0]?.cardId || 0} // 일단 첫 번째 명함 기준 목록 조회
                    onEnterRoom={(roomId, partnerName) => {
                        // 방을 클릭하면 'chat' 뷰로 이동하면서 파라미터 전달
                        dispatch({
                            type: 'NAVIGATE',
                            view: 'chat',
                            params: {
                                roomId,
                                partnerName,
                                myCardId: myCards[0]?.cardId,
                            },
                        });
                    }}
                />
            );

        case 'biometric':
            return <BiometricTest />;

        case 'nfc_exchange':
            const nfcExchangePayload = state.modal.payload;
            const myCardId = nfcExchangePayload?.myCardId;
            return (
                <NFCExchangeInitiation
                    myCardId={myCardId || myCards[0]?.cardId}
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
