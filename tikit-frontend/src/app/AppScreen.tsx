import React from 'react';
import { BusinessCard, Notification } from '@/types/index';
import { AppState } from './state/app.types';

// ---------------------------------------------------------
// 1. Screens (화면) - 폴더 위치 수정됨
// ---------------------------------------------------------

// 🔐 Auth (인증)
import { MainLanding } from '@/screens/auth/MainLanding';
import { PasswordResetScreen } from '@/screens/auth/PasswordResetScreen';
import { SignupScreen } from '@/screens/auth/SignupScreen';

// 🏠 Home (메인)
import { ContactsList } from '@/screens/home/ContactsList';

// 🪪 Wallet (지갑/명함첩)
import { MyCardsCollection } from '@/screens/wallet/MyCardsCollection';
import { CardDetail } from '@/screens/wallet/CardDetail';

// 🤝 Exchange (교환)
// (중요) ExchangeFlow는 화면 성격이 강하므로 screens/exchange로 잡았습니다.
// 만약 components/exchange 폴더에 두셨다면 경로를 '@/components/exchange/ExchangeFlow'로 쓰세요.
import ExchangeFlow from '@/components/exchange/ExchangeFlow'; 
import { NFCExchangeInitiation } from '@/screens/exchange/NFCExchangeInitiation';

// 💬 Social (소통/알림)
import { ChatPage } from '@/screens/social/ChatPage';
import { ChatDetail } from '@/screens/social/ChatDetail';
import { NotificationFeed } from '@/screens/social/NotificationFeed';

// 👤 Profile (내 정보) - (수정됨: screens/profile 폴더로 이동)
import { MyInfoScreen } from '@/screens/profile/MyInfoScreen';
import { BiometricTest } from '@/screens/profile/BiometricTest';

// 🗺️ Map (지도)
import MapView from '@/screens/map/MapView';

// 📋 Sidebar Pages (사이드바 메뉴 페이지)
import { AccountPage } from '@/components/sidebar/AccountPage';
import { NoticesPage } from '@/components/sidebar/NoticesPage';
import { SettingsPage } from '@/components/sidebar/SettingsPage';
import { UserGuidePage } from '@/components/sidebar/UserGuidePage';

// ---------------------------------------------------------
// 2. Components (부품)
// ---------------------------------------------------------

// 🔐 Auth Components
import FindIdPwModal from '@/components/auth/FindIdPwModal';
import SignupModal from '@/components/auth/SignupModal';


interface AppScreenProps {
  state: AppState;
  dispatch: React.Dispatch<any>;
  isLoggedIn: boolean;
  cards: BusinessCard[];
  myCards: Partial<BusinessCard>[];
  notifications: Notification[];
  accessToken: string | null;
  // Handlers
  handleLogin: () => Promise<boolean>;
  handleNormalLogin: (email: string, password: string) => Promise<boolean>;
  handleSimpleLogin: () => Promise<boolean>;
  handleLogout: () => Promise<boolean>;
  onScanComplete: (card: Partial<BusinessCard>) => void;
  onNewCardExchanged: (card: BusinessCard) => void;
  onDeleteCard: (cardId: string) => void;
  onRestoreCard: (cardId: string) => void;
  onPermanentDelete: (cardId: string) => void;
  onDeleteMyCard: (index: number) => void;
  onUpdateCard: (card: BusinessCard) => void;
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  onLoginSuccess: (accessToken?: string, refreshToken?: string, userData?: any) => Promise<void>;
}

export const AppScreen: React.FC<AppScreenProps> = ({
  state,
  dispatch,
  isLoggedIn,
  cards,
  myCards,
  notifications,
  accessToken,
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
      return (
        <PasswordResetScreen 
          onBack={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
        />
      );
    }
    if (modal.type === 'FIND_ID') {
      return (
        <FindIdPwModal
          visible={modal.type === 'FIND_ID'}
          onClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
        />
      );
    }
    if (modal.type === 'SIGNUP') {
      return (
        <SignupModal
          visible={modal.type === 'SIGNUP'}
          onClose={() => dispatch({ type: 'OPEN_MODAL', modal: 'NONE' })}
        />
      );
    }
    return (
      <MainLanding 
        onStart={() => dispatch({ type: 'START_APP' })}
        onLogin={handleLogin}
        onNormalLogin={async (email, password) => {
          const success = await handleNormalLogin(email, password);
          if (success) {
            dispatch({ type: 'START_APP' });
          }
        }}
        onSimpleLogin={handleSimpleLogin}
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
          onOpenScanner={(myCardId: any) => dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'EXCHANGE', payload: { myCardId } })}

          // 🚨 [수정 포인트 2] 여기도 혹시 에러나면 any로 바꾸세요
          onNavigateNFCExchange={(myCardId: any) => dispatch({ type: 'NAVIGATE', view: 'nfc_exchange', payload: { myCardId } })}

          onNewCardExchanged={onNewCardExchanged}
          setSelectedCard={(card: BusinessCard) => dispatch({ type: 'SELECT_CARD', card })}
          setCurrentView={(view: string) => dispatch({ type: 'NAVIGATE', view })}
          onSelectMyCard={(index: number) => dispatch({ type: 'SELECT_MY_CARD', card: myCards[index], index })}
          onLogout={handleLogout}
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
          onViewCard={(index) => dispatch({ type: 'SELECT_MY_CARD', card: myCards[index], index })}
        />
      );

    case 'map':
      return (
        <MapView
          cards={cards}
          onCardPress={(card) => dispatch({ type: 'SELECT_CARD', card })}
        />
      );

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
      return (
        <ChatPage 
          onSelectRoom={(roomId) => dispatch({ type: 'NAVIGATE', view: 'chat_detail', payload: { roomId } })}
        />
      );

    case 'chat_detail':
      return (
        <ChatDetail
          roomId={screen.payload?.roomId || 1}
          roomName={screen.payload?.roomName}
          roomCompany={screen.payload?.roomCompany}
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