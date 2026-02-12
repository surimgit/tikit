import { useCallback, useMemo } from 'react';

type UseAppViewModelParams = {
  state: any;
  dispatch: React.Dispatch<any>;
  isLoggedIn: boolean;
  userInfo: any;
  accessToken: string | null;
  walletCards: any[];
  myCards: any[];
  myPasses: any[];
  notifications: any[];
  activeTab: 'card' | 'pass';
  activeCardIndex: number;
  setActiveCardIndex: (index: number) => void;
  loadMyCards: (token: string) => void;
  setWalletCards: (cards: any[] | ((prev: any[]) => any[])) => void;
  refreshWallet: () => void;
  setMainCard: (id: number, token: string) => void;
  setMyCards: (cards: any[]) => void;
  isRefreshingMyInfo: boolean;
  handleLogin: () => Promise<boolean>;
  handleNormalLogin: (email: string, password: string) => Promise<boolean>;
  handleSimpleLogin: () => Promise<boolean>;
  handleLogout: () => Promise<boolean>;
  handleScanComplete: (card: any, source?: string) => void;
  handleCreateCard: (card: any) => void;
  handleViewChange: (view: any) => void;
  handleUpdateCard: (card: any) => void;
  handleNotificationClick: (notification: any) => void;
  handleLoginSuccess: (accessToken?: string, refreshToken?: string, userData?: any) => Promise<void>;
  handleRefreshMyInfo: () => Promise<void>;
  handleDeleteCard: (cardId: number) => void;
  handleRestoreCard: (cardId: number) => void;
  handlePermanentDelete: (cardId: number) => void;
  handleDeleteMyCard: (index: number) => void;
  handleProfileUpdated: (nextUserInfo: any) => Promise<void>;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  deleteAll: () => Promise<void>;
  handleCompleteNFCExchange: () => void;
  unreadCount: number;
};

export function useAppViewModel(params: UseAppViewModelParams) {
  const onNewCardExchanged = useCallback((card: any) => {
    params.setWalletCards([card, ...params.walletCards]);
    params.refreshWallet();
  }, [params]);

  const onRefreshMyCards = useCallback(() => {
    if (params.accessToken) {
      params.loadMyCards(params.accessToken);
    }
  }, [params.accessToken, params.loadMyCards]);

  const onSetMainCard = useCallback((id: number) => {
    if (!params.accessToken) return;
    params.setMainCard(id, params.accessToken);
  }, [params.accessToken, params.setMainCard]);

  const appScreenProps = useMemo(() => ({
    state: params.state,
    dispatch: params.dispatch,
    isLoggedIn: params.isLoggedIn,
    userInfo: params.userInfo,
    accessToken: params.accessToken,
    cards: params.walletCards,
    myCards: params.myCards,
    myPasses: params.myPasses,
    notifications: params.notifications,
    handleLogin: params.handleLogin,
    handleNormalLogin: params.handleNormalLogin,
    handleSimpleLogin: params.handleSimpleLogin,
    handleLogout: params.handleLogout,
    onScanComplete: params.handleScanComplete,
    onNewCardExchanged,
    onDeleteCard: params.handleDeleteCard,
    onRestoreCard: params.handleRestoreCard,
    onPermanentDelete: params.handlePermanentDelete,
    onDeleteMyCard: params.handleDeleteMyCard,
    onUpdateCard: params.handleUpdateCard,
    onCreateCard: params.handleCreateCard,
    onNotificationClick: params.handleNotificationClick,
    onMarkAsRead: params.markAsRead,
    onMarkAllAsRead: params.markAllAsRead,
    onLoginSuccess: params.handleLoginSuccess,
    onRefreshMyCards,
    onProfileUpdated: params.handleProfileUpdated,
    activeTab: params.activeTab,
    onActiveCardIndexChange: params.setActiveCardIndex,
    activeCardIndex: params.activeCardIndex,
  }), [
    params.state,
    params.dispatch,
    params.isLoggedIn,
    params.userInfo,
    params.accessToken,
    params.walletCards,
    params.myCards,
    params.myPasses,
    params.notifications,
    params.handleLogin,
    params.handleNormalLogin,
    params.handleSimpleLogin,
    params.handleLogout,
    params.handleScanComplete,
    onNewCardExchanged,
    params.handleDeleteCard,
    params.handleRestoreCard,
    params.handlePermanentDelete,
    params.handleDeleteMyCard,
    params.handleUpdateCard,
    params.handleCreateCard,
    params.handleNotificationClick,
    params.markAsRead,
    params.markAllAsRead,
    params.handleLoginSuccess,
    onRefreshMyCards,
    params.handleProfileUpdated,
    params.activeTab,
    params.setActiveCardIndex,
    params.activeCardIndex,
  ]);

  const appModalsProps = useMemo(() => ({
    state: params.state,
    dispatch: params.dispatch,
    myCards: params.myCards,
    setMyCards: params.setMyCards,
    notifications: params.notifications,
    userInfo: params.userInfo,
    accessToken: params.accessToken,
    onProfileUpdated: params.handleProfileUpdated,
    isRefreshingMyInfo: params.isRefreshingMyInfo,
    onScanComplete: params.handleScanComplete,
    onCreateCard: params.handleCreateCard,
    onSetMainCard,
    onNotificationClick: params.handleNotificationClick,
    onMarkAsRead: params.markAsRead,
    onMarkAllAsRead: params.markAllAsRead,
    onDeleteAllNotifications: params.deleteAll,
    onRefreshMyInfo: params.handleRefreshMyInfo,
    onDeleteMyCard: params.handleDeleteMyCard,
    onCompleteNFCExchange: params.handleCompleteNFCExchange,
  }), [
    params.state,
    params.dispatch,
    params.myCards,
    params.setMyCards,
    params.notifications,
    params.userInfo,
    params.accessToken,
    params.handleProfileUpdated,
    params.isRefreshingMyInfo,
    params.handleScanComplete,
    params.handleCreateCard,
    onSetMainCard,
    params.handleNotificationClick,
    params.markAsRead,
    params.markAllAsRead,
    params.deleteAll,
    params.handleRefreshMyInfo,
    params.handleDeleteMyCard,
    params.handleCompleteNFCExchange,
  ]);

  return {
    appScreenProps,
    appModalsProps,
    unreadCount: params.unreadCount,
    onViewChange: params.handleViewChange,
  };
}
