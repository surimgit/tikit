import { useCallback } from 'react';
import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { BusinessCard, Notification, ViewType } from '@/types/index';
import { UserInfo } from '@/hooks/useKakaoAuth';
import { createMyCard, updateMyCard, deleteMyCard, fetchMyCards } from '@/api/myCards';
import { createExchangeSession, completeExchangeNFC } from '@/api/exchange';
import { AppState } from './state/app.types';

interface HandlersInput {
  state: AppState;
  dispatch: React.Dispatch<any>;
  cards: BusinessCard[];
  setCards: (cards: BusinessCard[]) => void;
  myCards: Partial<BusinessCard>[];
  setMyCards: (cards: Partial<BusinessCard>[]) => void;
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
  notifications: Notification[];
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
}

export function useAppHandlers(input: HandlersInput) {
  const { state, dispatch, cards, setCards, myCards, setMyCards, accessToken, setMainCard, loadMyInfo, setAccessToken, setRefreshToken, setUserInfo, setIsLoggedIn, handleLogin, handleNormalLogin, handleSimpleLogin, handleLogout, markAsRead, markAllAsRead } = input;

  // 프론트 카드 데이터를 백엔드 스키마로 변환
  const toBackendCard = useCallback((card: Partial<BusinessCard>): Record<string, any> => {
    return {
      cardType: 'GENERAL',
      nickname: card.name ?? '',
      organization: card.company ?? '',
      position: card.position ?? '',
      cardEmail: card.email ?? '',
      personPhone: card.phone ?? '',
      companyPhone: '',
      faxNum: '',
      address: card.address ?? '',
      webUrl: card.website ?? '',
      introduction: card.notes ?? '',
      profileImageUrl: card.imageUrl ?? '',
      designTemplate: 1,
      isPublic: true,
    };
  }, []);

  const handleScanComplete = useCallback((scannedCard: Partial<BusinessCard>, source?: string) => {
    // NEW: purpose 기반으로 처리 (source는 하위호환용)
    const purpose = source === 'add_card' ? 'ADD_CARD' : 'EXCHANGE';
    
    if (purpose === 'ADD_CARD') {
      // ADD_CARD: SCANNER 닫고 CREATE_FORM에 draftCard 전달
      dispatch({ type: 'CLOSE_SCAN_MODAL' });
      setTimeout(() => {
        dispatch({ 
          type: 'OPEN_MODAL', 
          modal: 'CREATE_FORM',
          payload: { draftCard: scannedCard }
        });
      }, 100);
    } else {
      // EXCHANGE: 교환 세션 생성 후 NFC 모달 열기
      handleStartNFCExchange(scannedCard);
    }
  }, [dispatch]);

  /**
   * NFC 교환 시작
   * 1. 교환 세션 API 호출
   * 2. NFC_EXCHANGE 모달 열기
   */
  const handleStartNFCExchange = useCallback(
    async (scannedCard: Partial<BusinessCard>) => {
      try {
        if (!accessToken) {
          Alert.alert('오류', '로그인이 필요합니다');
          return;
        }

        // 현재 스캔 모달에서 전달받은 myCardId
        const scanPayload = state.modal.payload;
        const myCardId = scanPayload?.myCardId;

        if (!myCardId) {
          Alert.alert('오류', '교환할 명함을 선택해주세요');
          return;
        }

        const partnerUserId = (scannedCard as any)?.userId || (scannedCard as any)?.id;
        const partnerCardId = (scannedCard as any)?.cardId || (scannedCard as any)?.id;

        if (!partnerUserId || !partnerCardId) {
          Alert.alert('오류', '파트너 정보가 불완전합니다');
          return;
        }

        dispatch({ type: 'CLOSE_SCAN_MODAL' });
        setTimeout(async () => {
          try {
            // 위치 정보 가져오기 (성공시 주소 포함)
            let locationData: { lat?: number; lng?: number; placeAddr?: string } = {};
            try {
              const { status } = await Location.requestForegroundPermissionsAsync();
              if (status === 'granted') {
                const location = await Location.getCurrentPositionAsync({});
                locationData.lat = location.coords.latitude;
                locationData.lng = location.coords.longitude;

                // 역지오코딩으로 주소 가져오기
                const address = await Location.reverseGeocodeAsync({
                  latitude: location.coords.latitude,
                  longitude: location.coords.longitude
                });

                if (address && address.length > 0) {
                  const addr = address[0];
                  // 전체 주소 포맷팅 (예: 서울 강남구 테헤란로 212)
                  const fullAddress = [
                    addr.region, 
                    addr.city, 
                    addr.district, 
                    addr.street, 
                    addr.streetNumber
                  ].filter(Boolean).join(' ');
                   
                  locationData.placeAddr = fullAddress;
                }
              }
            } catch (locError) {
              console.log('위치 정보 가져오기 실패 (무시됨):', locError);
            }

            // 교환 세션 생성
            const session = await createExchangeSession(
              {
                partnerUserId,
                myCardId,
                partnerCardId,
                ...locationData
              },
              accessToken
            );

            // NFC_EXCHANGE 모달 열기
            dispatch({
              type: 'OPEN_NFC_EXCHANGE_MODAL',
              session,
              partnerCard: scannedCard,
            });
          } catch (error) {
            console.error('NFC 교환 세션 생성 실패:', error);
            Alert.alert('오류', '교환 세션 생성에 실패했습니다');
          }
        }, 100);
      } catch (error) {
        console.error('NFC 교환 시작 실패:', error);
        Alert.alert('오류', '교환을 시작할 수 없습니다');
      }
    },
    [state, accessToken, dispatch]
  );

  /**
   * NFC 교환 완료
   */
  const handleCompleteNFCExchange = useCallback(async () => {
    try {
      if (!accessToken) {
        Alert.alert('오류', '로그인이 필요합니다');
        return;
      }

      const session = state.modal.payload?.session;
      const partnerCard = state.modal.payload?.partnerCard;

      if (!session) {
        Alert.alert('오류', '교환 세션이 없습니다');
        return;
      }

      // NFC 교환 완료 API 호출
      await completeExchangeNFC(session.sessionId, accessToken);

      // 모달 닫기
      dispatch({ type: 'CLOSE_NFC_EXCHANGE_MODAL' });

      // 명함 보관함에 추가
      const newCard: BusinessCard = {
        ...scannedCard,
        id: Date.now(),
        exchangedAt: new Date(),
        location: { lat: 37.5219, lng: 126.9245, address: '여의도 IFC몰' },
      } as BusinessCard;
      setCards([newCard, ...cards]);

      // 화면 전환 및 알림
      dispatch({ type: 'SELECT_CARD', card: newCard });
      dispatch({ type: 'NAVIGATE', view: 'contacts' });
      Alert.alert('성공', `${partnerCard.name}님과 명함 교환이 완료되었습니다! 🎉`);
    } catch (error) {
      console.error('NFC 교환 완료 실패:', error);
      Alert.alert('오류', '교환 완료에 실패했습니다');
    }
  }, [state, accessToken, dispatch, cards, setCards]);

  const handleCreateCard = useCallback(async (cardData: Partial<BusinessCard>) => {
    const cardsArray = Array.isArray(myCards) ? myCards : [];
    try {
      if (!accessToken) {
        // 토큰이 없으면 로컬 업데이트만 수행
        if (state.screen.editingMyCardIndex !== null) {
          const updatedCards = [...cardsArray];
          updatedCards[state.screen.editingMyCardIndex] = cardData;
          setMyCards(updatedCards);
        } else {
          setMyCards([...cardsArray, cardData]);
        }
      } else {
        // 토큰이 있으면 서버 반영
        if (state.screen.editingMyCardIndex !== null) {
          // 부분 수정: PATCH 사용 (cardUpdateId는 서버에서 증가)
          const existing = cardsArray[state.screen.editingMyCardIndex];
          const id = (existing as any)?.id ?? (existing as any)?.cardId;
          if (!id) {
            throw new Error('명함 ID를 찾을 수 없습니다.');
          }
          const payload = toBackendCard(cardData);
          // PATCH 응답: { cardId, occurredAt } - 전체 데이터 아님
          const patchResponse = await updateMyCard(accessToken, String(id), payload as any);
          // PATCH 성공 후 전체 명함 데이터를 다시 로드해야 함 (아래에서 fetchMyCards로 처리)
          console.log('명함 수정 성공:', patchResponse);
        } else {
          const payload = toBackendCard(cardData);
          const created = await createMyCard(accessToken, payload as any);
          setMyCards([created, ...cardsArray]);
        }

        // 서버 반영 후 최신 리스트로 새로고침 (PATCH 후 전체 데이터 로드)
        try {
          const fresh = await fetchMyCards(accessToken);
          setMyCards(fresh);
        } catch (refreshErr) {
          console.warn('myCards 갱신 실패:', refreshErr);
        }
      }
    } catch (e: any) {
      console.error('명함 저장 실패:', e);
      Alert.alert('명함 저장 실패', e?.message || '잠시 후 다시 시도해주세요.');
    } finally {
      dispatch({ type: 'CLEAR_EDIT_INDEX' });
      dispatch({ type: 'CLOSE_MODAL' });
      dispatch({ type: 'NAVIGATE', view: 'exchange' });
    }
  }, [state.screen.editingMyCardIndex, myCards, setMyCards, dispatch, accessToken]);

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

  const handleDeleteCard = useCallback((cardId: number) => {
    const updatedCards = cards.map(c => c.id === cardId ? { ...c, deletedAt: new Date() } : c);
    setCards(updatedCards);
  }, [cards, setCards]);

  const handleRestoreCard = useCallback((cardId: number) => {
    const updatedCards = cards.map(c => {
      if (c.id === cardId) {
        const { deletedAt, ...rest } = c;
        return rest;
      }
      return c;
    });
    setCards(updatedCards);
  }, [cards, setCards]);

  const handlePermanentDelete = useCallback((cardId: number) => {
    setCards(cards.filter(c => c.id !== cardId));
  }, [cards, setCards]);

  const handleDeleteMyCard = useCallback(async (index: number) => {
    const target = myCards[index];
    const id = (target as any)?.id ?? (target as any)?.cardId;
    
    console.log('🗑️ 삭제 시도:', { index, id, target });
    
    if (!id) {
      Alert.alert('삭제 실패', '명함 ID를 찾을 수 없습니다.');
      return;
    }
    
    try {
      if (accessToken) {
        console.log('🗑️ 서버 삭제 요청:', id);
        await deleteMyCard(accessToken, id);
        console.log('✅ 서버 삭제 성공');
      }
      
      // 로컬에서도 제거
      setMyCards(myCards.filter((_, i) => i !== index));

      // 서버 사용 중이라면 최신 리스트로 동기화
      if (accessToken) {
        try {
          const fresh = await fetchMyCards(accessToken);
          console.log('✅ 목록 갱신 완료:', fresh.length);
          setMyCards(fresh);
        } catch (refreshErr) {
          console.warn('myCards 갱신 실패:', refreshErr);
        }
      }
    } catch (e: any) {
      console.error('❌ 명함 삭제 실패:', e);
      Alert.alert('명함 삭제 실패', e?.message || '잠시 후 다시 시도해주세요.');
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
    handleStartNFCExchange,
    handleCompleteNFCExchange,
  };
}
