import { useCallback } from 'react';
import { Alert } from 'react-native';
import { BusinessCard, Notification, ViewType } from '@/types/index';
import { UserInfo } from '@/hooks/useKakaoAuth';
import { AppState } from './state/app.types';

interface HandlersInput {
  state: AppState;
  dispatch: React.Dispatch<any>;
  cards: BusinessCard[];
  setCards: (cards: BusinessCard[]) => void;
  myCards: Partial<BusinessCard>[];
  setMyCards: (cards: Partial<BusinessCard>[]) => void;
  accessToken: string | null;
  setMainCard: (id: string, token: string) => void;
  loadMyInfo: (token?: string) => Promise<UserInfo | null>;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setUserInfo: (info: UserInfo | null) => void;
  setIsLoggedIn: (value: boolean) => void;
  handleLogin: () => Promise<boolean>;
  handleNormalLogin: (email: string, password: string) => Promise<boolean>;
  handleSimpleLogin: () => Promise<boolean>;
  handleLogout: () => Promise<boolean>;
  notifications: Notification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export function useAppHandlers(input: HandlersInput) {
  const { state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, markAsRead, markAllAsRead } = input;

  const handleScanComplete = useCallback((scannedCard: Partial<BusinessCard>) => {
    const newCard: BusinessCard = {
      ...scannedCard,
      id: Date.now().toString(),
      exchangedAt: new Date(),
      location: { lat: 37.5219, lng: 126.9245, address: '여의도 IFC몰' },
    } as BusinessCard;
    setCards([newCard, ...cards]);
    dispatch({ type: 'CLOSE_MODAL' });
    dispatch({ type: 'SELECT_CARD', card: newCard });
    dispatch({ type: 'NAVIGATE', view: 'contacts' });
    Alert.alert('성공', `${scannedCard.name}님의 명함이 보관함에 저장되었습니다!`);
  }, [cards, setCards, dispatch]);

  const handleCreateCard = useCallback((cardData: Partial<BusinessCard>) => {
    const cardsArray = Array.isArray(myCards) ? myCards : [];
    if (state.screen.editingMyCardIndex !== null) {
      const updatedCards = [...cardsArray];
      updatedCards[state.screen.editingMyCardIndex] = cardData;
      setMyCards(updatedCards);
    } else {
      setMyCards([...cardsArray, cardData]);
    }
    dispatch({ type: 'CLEAR_EDIT_INDEX' });
    dispatch({ type: 'CLOSE_MODAL' });
    dispatch({ type: 'NAVIGATE', view: 'exchange' });
  }, [state.screen.editingMyCardIndex, myCards, setMyCards, dispatch]);

  const handleViewChange = useCallback((view: ViewType) => {
    if (view === 'create') {
      dispatch({ type: 'OPEN_MODAL', modal: 'CREATE_MODAL' });
    } else {
      dispatch({ type: 'NAVIGATE', view });
    }
  }, [dispatch]);

  const handleUpdateCard = useCallback((updatedCard: BusinessCard) => {
    setCards(cards.map((c) => c.id === updatedCard.id ? updatedCard : c));
    dispatch({ type: 'SELECT_CARD', card: updatedCard });
  }, [cards, setCards, dispatch]);

  const handleNotificationClick = useCallback((notification: Notification) => {
    const card = cards.find(c => c.id === notification.cardId);
    if (card) {
      dispatch({ type: 'SELECT_CARD', card });
      dispatch({ type: 'NAVIGATE', view: 'contacts' });
      dispatch({ type: 'CLOSE_MODAL' });
    }
  }, [cards, dispatch]);

  const handleLoginSuccess = useCallback(async (accessToken?: string, refreshToken?: string, userData?: any) => {
    try {
      if (accessToken && refreshToken) {
        setAccessToken(accessToken);
        setRefreshToken(refreshToken);

        let userInfo: UserInfo | null = null;
        try {
          userInfo = await loadMyInfo(accessToken);
        } catch (err) {
          console.warn('userInfo 조회 실패:', err);
          if (userData) {
            userInfo = {
              id: userData.id || userData.loginId || '',
              userId: userData.userId,
              loginId: userData.loginId,
              nickname: userData.nickname || userData.name || '사용자',
              name: userData.name,
              email: userData.email,
            };
          }
        }

        if (userInfo) {
          setUserInfo(userInfo);
        }

        setIsLoggedIn(true);
        dispatch({ type: 'CLOSE_MODAL' });

        Alert.alert(
          '회원가입 완료',
          `${userInfo?.nickname || userInfo?.name || '사용자'}님, 환영합니다!`,
          [{ text: '확인' }]
        );
      }
    } catch (error: any) {
      console.error('로그인 후 처리 오류:', error);
    }
  }, [setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, loadMyInfo, dispatch]);

  const handleRefreshMyInfo = useCallback(async () => {
    if (state.isRefreshingMyInfo) return;
    try {
      dispatch({ type: 'SET_REFRESHING', value: true });
      await loadMyInfo();
    } catch (error: any) {
      Alert.alert('내 정보 조회 실패', error?.message || '내 정보를 불러올 수 없습니다.');
    } finally {
      dispatch({ type: 'SET_REFRESHING', value: false });
    }
  }, [state.isRefreshingMyInfo, loadMyInfo, dispatch]);

  const handleDeleteCard = useCallback((cardId: string) => {
    const updatedCards = cards.map(c => c.id === cardId ? { ...c, deletedAt: new Date() } : c);
    setCards(updatedCards);
  }, [cards, setCards]);

  const handleRestoreCard = useCallback((cardId: string) => {
    const updatedCards = cards.map(c => {
      if (c.id === cardId) {
        const { deletedAt, ...rest } = c;
        return rest;
      }
      return c;
    });
    setCards(updatedCards);
  }, [cards, setCards]);

  const handlePermanentDelete = useCallback((cardId: string) => {
    setCards(cards.filter(c => c.id !== cardId));
  }, [cards, setCards]);

  const handleDeleteMyCard = useCallback((index: number) => {
    setMyCards(myCards.filter((_, i) => i !== index));
  }, [myCards, setMyCards]);

  return {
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
  };
}
