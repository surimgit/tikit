import { useCallback } from 'react';
import { MyCardSummary } from '@/types/mycard';
import { CardScanResultResponse } from '@/types/cardscan';
import { UserInfo } from '@/hooks/legacy/useAuth';
import { createMyCard, updateMyCard, deleteMyCard, fetchMyCardList } from '@/services/mycard';
import { deleteWalletCard, restoreWalletCard, deleteWalletTrashCard } from '@/services/wallet';
import { isSuccess } from '@/utils/http';
import { AppState, ViewType } from './state/app.types';
import Toast from 'react-native-toast-message';

interface HandlersInput {
  state: AppState;
  dispatch: React.Dispatch<any>;
  cards: any[]; // TODO: WalletCardSummary
  setCards: (cards: any[]) => void;
  myCards: Partial<MyCardSummary>[];
  setMyCards: (cards: Partial<MyCardSummary>[]) => void;
  accessToken: string | null;
  setMainCard: (id: number, token: string) => void;
  loadMyInfo: (token?: string) => Promise<UserInfo | null>;
  setAccessToken: (token: string) => void;
  setRefreshToken: (token: string) => void;
  setUserInfo: (info: UserInfo | null) => void;
  setIsLoggedIn: (value: boolean) => void;
  handleLogin: () => Promise<boolean>;
  handleNormalLogin: (email: string, password: string) => Promise<boolean>;
  handleSimpleLogin: () => Promise<boolean>;
  handleLogout: () => Promise<boolean>;
  notifications: any[];
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  onScanComplete?: (card: CardScanResultResponse, source?: string) => void;
}

export function useAppHandlers(input: HandlersInput) {
  const { state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, markAsRead, markAllAsRead } = input;

  // 프론트 카드 데이터를 백엔드 스키마로 변환
  const toBackendCard = useCallback((card: Partial<MyCardSummary>): Record<string, any> => {
    return {
      cardType: 'GENERAL',
      nickname: card.nickname ?? '',
      organization: card.organization ?? '',
      position: card.position ?? '',
      cardEmail: card.cardEmail ?? '',
      personPhone: card.personPhone ?? '',
      companyPhone: card.companyPhone ?? '',
      faxNum: card.faxNum ?? '',
      address: card.address ?? '',
      // webUrl: card.website ?? '',
      // introduction: card.notes ?? '',
      profileImageUrl: card.profileImageUrl ?? '',
      designTemplate: card.designTemplate ?? 1,
      isPublic: true,
    };
  }, []);

  const handleScanComplete = useCallback(async (scannedCard: CardScanResultResponse, source?: string) => {
    // NEW: purpose 기반으로 처리 (source는 하위호환용)
    const purpose = source === 'add_card' ? 'ADD_CARD' : 'EXCHANGE';
    console.log(`[AppHandlers] handleScanComplete. Source: ${source}, Purpose: ${purpose}`);
    
    if (purpose === 'ADD_CARD') {
      // [FIX] ScanModal에서 이미 createMyCard로 저장을 완료했습니다.
      // 따라서 여기서는 폼을 다시 열지 않고, 목록을 갱신한 뒤 보관함으로 이동합니다.
      
      // 1. 먼저 모달 닫기
      dispatch({ type: 'CLOSE_SCAN_MODAL' });

      // 2. [중요] 즉시 페이지 이동 (API 대기 안 함)
      // 사용자가 "저장"을 느낄 수 있도록 즉시 반응
      setTimeout(() => {
          dispatch({ type: 'NAVIGATE', view: 'mycards' });
      }, 50); // 모달 닫힘 애니메이션 고려 50ms 딜레이
      
      if (accessToken) {
        try {
          console.log('[AppHandlers] 명함 목록 갱신 시작...');
          const result = await fetchMyCardList(accessToken);
          if (isSuccess(result)) {
            console.log(`[AppHandlers] 명함 목록 갱신 성공 (총 ${result.data.cards?.length}개)`);
            setMyCards(result.data.cards);
          } else {
             console.warn('[AppHandlers] 명함 목록 갱신 실패 (API Error):', result);
          }
        } catch (e) {
          console.error('[AppHandlers] 명함 목록 갱신 중 예외 발생:', e);
        }
      }

      // OLD Logic (Draft -> Form)
      /*
      const draftCard: Omit<MyCardSummary, 'cardId'> & { cardId?: number } = {
        nickname: scannedCard.name,
        cardEmail: scannedCard.email,
        personPhone: scannedCard.phoneNumber,
        organization: scannedCard.organization,
        position: scannedCard.position,
      };
      
      setTimeout(() => {
        dispatch({ 
          type: 'OPEN_MODAL', 
          modal: 'CREATE_FORM',
          payload: { draftCard }
        });
      }, 100);
      */
    } else {
      // EXCHANGE: 스캔 결과를 보관함에 직접 추가
      const newCard: any = {
        id: Date.now(),
        name: scannedCard.name,
        email: scannedCard.email,
        phoneNumber: scannedCard.phoneNumber,
        organization: scannedCard.organization,
        position: scannedCard.position,
        exchangedAt: new Date(),
        location: { lat: 37.5219, lng: 126.9245, address: '여의도 IFC몰' },
      };
      setCards([newCard, ...cards]);

      // 화면 전환 및 알림
      dispatch({ type: 'SELECT_CARD', card: newCard });
      dispatch({ type: 'NAVIGATE', view: 'contacts' });
      console.log('성공', `${scannedCard.name}님의 명함이 보관함에 저장되었습니다!`);
    }
  }, [state, accessToken, dispatch, cards, setCards]);
  // }, [dispatch, cards, setCards]);

  const handleCreateCard = useCallback(async (cardData: Partial<MyCardSummary>) => {
    const cardsArray = Array.isArray(myCards) ? myCards : [];
    try {
      if (!accessToken) {
        // 토큰이 없으면 로컬 업데이트만 수행
        if (state.screen.editingMyCardIndex !== null) {
          const updatedCards = [...cardsArray];
          // 타입 강제 변환 (로컬 모드일 때만)
          updatedCards[state.screen.editingMyCardIndex] = cardData as Partial<MyCardSummary>;
          setMyCards(updatedCards);
          Toast.show({
            type: 'success',
            text1: '저장 완료',
            text2: '명함이 수정되었습니다.',
          });
        } else {
          setMyCards([...cardsArray, cardData as Partial<MyCardSummary>]);
          Toast.show({
            type: 'success',
            text1: '저장 완료',
            text2: '명함이 생성되었습니다.',
          });
        }
      } else {
        // 토큰이 있으면 서버 반영
        if (state.screen.editingMyCardIndex !== null) {
          // 부분 수정: PATCH 사용
          const existing = cardsArray[state.screen.editingMyCardIndex];
          const id = existing?.cardId;
          if (!id) {
            throw new Error('명함 ID를 찾을 수 없습니다.');
          }
          const payload = toBackendCard(cardData);
          const result = await updateMyCard(accessToken, Number(id), payload as any);
          if (isSuccess(result)) {
            console.log('명함 수정 성공:', result.data);
            Toast.show({
              type: 'success',
              text1: '저장 완료',
              text2: '명함이 수정되었습니다.',
            });
          } else {
            throw new Error(result.message || '명함 수정 실패');
          }
        } else {
          const payload = toBackendCard(cardData);
          const result = await createMyCard(accessToken, payload as any);
          if (isSuccess(result)) {
            console.log('명함 생성 성공:', result.data);
            Toast.show({
              type: 'success',
              text1: '저장 완료',
              text2: '명함이 생성되었습니다.',
            });
          } else {
            throw new Error(result.message || '명함 생성 실패');
          }
        }

        // 서버 반영 후 최신 리스트로 새로고침
        const freshResult = await fetchMyCardList(accessToken);
        if (isSuccess(freshResult)) {
          setMyCards(freshResult.data.cards);
        } else {
          console.warn('myCards 갱신 실패:', freshResult.errors);
        }
      }
    } catch (e: any) {
      console.error('명함 저장 실패:', e);
      Toast.show({
        type: 'error',
        text1: '저장 실패',
        text2: e?.message || '잠시 후 다시 시도해주세요.',
      });
    } finally {
      dispatch({ type: 'CLEAR_EDIT_INDEX' });
      dispatch({ type: 'CLOSE_MODAL' });
      dispatch({ type: 'NAVIGATE', view: 'mycards' });
    }
  }, [state.screen.editingMyCardIndex, myCards, setMyCards, dispatch, accessToken, toBackendCard]);

  const handleViewChange = useCallback((view: ViewType) => {
    dispatch({ type: 'NAVIGATE', view });
  }, [dispatch]);

  const handleUpdateCard = useCallback((updatedCard: any) => {
    setCards(cards.map((c) => {
      // 서버 데이터(cardId)와 로컬 임시 데이터(id) 모두 대응
      const currentId = c.cardId || c.id;
      const targetId = updatedCard.cardId || updatedCard.id;
      // 둘 다 식별자가 없으면(undefined) 일치하지 않는 것으로 처리
      if (!currentId || !targetId) return c;
      
      return currentId === targetId ? updatedCard : c;
    }));
    dispatch({ type: 'SELECT_CARD', card: updatedCard });
  }, [cards, setCards, dispatch]);

  const handleNotificationClick = useCallback((notification: any) => {
    try {
      if (!notification || !notification.cardId) {
        console.warn('알림 정보가 유효하지 않음:', notification);
        return;
      }
      const card = cards?.find(c => c?.id === notification.cardId);
      if (card) {
        dispatch({ type: 'SELECT_CARD', card });
        dispatch({ type: 'NAVIGATE', view: 'contacts' });
        dispatch({ type: 'CLOSE_MODAL' });
      } else {
        console.warn('해당 카드를 찾을 수 없습니다:', notification.cardId);
      }
    } catch (error: any) {
      console.error('알림 클릭 중 에러:', error);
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

        console.log(
          '회원가입 완료',
          `${userInfo?.nickname || userInfo?.name || '사용자'}님, 환영합니다!`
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
      console.log('내 정보 조회 실패', error?.message || '내 정보를 불러올 수 없습니다.');
    } finally {
      dispatch({ type: 'SET_REFRESHING', value: false });
    }
  }, [state.isRefreshingMyInfo, loadMyInfo, dispatch]);

  const handleDeleteCard = useCallback(async (cardId: number) => {
    if (!accessToken) {
      console.warn('명함 삭제: accessToken 없음');
      return;
    }

    try {
      console.log(`명함 휴지통 이동 시작: ${cardId}`);
      const result = await deleteWalletCard(accessToken, cardId);
      
      if (result.success) {
        console.log(`명함 ${cardId} 휴지통 이동 완료`);
        // 메모리에서 status를 'TRASH'로 변경
        const updatedCards = cards.map(c => 
          c.cardId === cardId ? { ...c, status: 'TRASH' } : c
        );
        setCards(updatedCards);
      } else {
        console.warn('명함 삭제 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 삭제 오류:', error);
    }
  }, [accessToken, cards, setCards]);

  const handleRestoreCard = useCallback(async (cardId: number) => {
    if (!accessToken) {
      console.warn('명함 복원: accessToken 없음');
      return;
    }

    try {
      console.log(`명함 복원 시작: ${cardId}`);
      const result = await restoreWalletCard(accessToken, cardId);

      if (result.success) {
        const updatedCards = cards.map((c) =>
          c.cardId === cardId ? { ...c, status: 'LINKED' } : c
        );
        setCards(updatedCards);
        console.log(`명함 ${cardId} 복원 완료`);
      } else {
        console.warn('명함 복원 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 복원 오류:', error);
    }
  }, [accessToken, cards, setCards]);

  const handlePermanentDelete = useCallback(async (cardId: number) => {
    if (!accessToken) {
      console.warn('명함 영구삭제: accessToken 없음');
      return;
    }

    try {
      console.log(`명함 영구삭제 시작: ${cardId}`);
      const result = await deleteWalletTrashCard(accessToken, cardId);
      
      if (result.success) {
        console.log(`명함 ${cardId} 영구삭제 완료`);
        setCards(cards.filter(c => c.cardId !== cardId));
      } else {
        console.warn('명함 영구삭제 실패:', result.message);
      }
    } catch (error) {
      console.error('명함 영구삭제 오류:', error);
    }
  }, [accessToken, cards, setCards]);

  const handleDeleteMyCard = useCallback(async (index: number) => {
    const target = myCards[index];
    const id = target?.cardId;
    
    console.log('🗑️ 삭제 시도:', { index, id, target });
    
    if (!id) {
      console.log('삭제 실패', '명함 ID를 찾을 수 없습니다.');
      return;
    }

    // [Optimistic Update] 로컬 상태 즉시 반영 (UI 반응성 향상)
    const previousCards = [...myCards];
    setMyCards(myCards.filter((_, i) => i !== index));
    
    try {
      if (accessToken) {
        console.log('🗑️ 서버 삭제 요청:', id);
        const result = await deleteMyCard(accessToken, id);
        if (isSuccess(result)) {
          console.log('✅ 서버 삭제 성공');
          Toast.show({
            type: 'success',
            text1: '삭제 완료',
            text2: '명함이 삭제되었습니다.',
          });

          // 서버 반영 성공 후 최신 리스트 동기화 (선택적)
          const freshResult = await fetchMyCardList(accessToken);
          if (isSuccess(freshResult)) {
            setMyCards(freshResult.data.cards);
          }
        } else {
          // 서버 삭제 실패 시 롤백
          setMyCards(previousCards);
          throw new Error(result.message || '명함 삭제 실패');
        }
      } else {
        Toast.show({
          type: 'success',
          text1: '삭제 완료',
          text2: '명함이 삭제되었습니다.',
        });
      }
    } catch (e: any) {
      console.error('❌ 명함 삭제 실패:', e);
      // 에러 발생 시 롤백 (accessToken이 없는 경우 로컬 삭제는 유지되므로 여기서 롤백하지 않음)
      if (accessToken) {
         setMyCards(previousCards);
      }
      Toast.show({
        type: 'error',
        text1: '삭제 실패',
        text2: e?.message || '잠시 후 다시 시도해주세요.',
      });
    }
  }, [myCards, setMyCards, accessToken]);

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
