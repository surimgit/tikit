import { useState, useEffect } from 'react';
import { MyCardSummary } from '@/types/mycard';
import { fetchMyCardList, setMyCardAsMain } from '@/services/mycard';
import { isSuccess } from '@/utils/http';

export function useMyCards(isLoggedIn: boolean, accessToken: string | null) {
  const [myCards, setMyCards] = useState<Partial<MyCardSummary>[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // 내 명함 목록 조회
  const loadMyCards = async (accessToken: string) => {
    console.log('📥 loadMyCards 호출됨');
    if (!accessToken) {
      console.warn('❌ accessToken이 없습니다');
      return;
    }

    try {
      setIsLoading(true);
      console.log('🌐 API 호출 시작 - fetchMyCardList');
      const result = await fetchMyCardList(accessToken);
      console.log('🌐 API 응답:', JSON.stringify(result, null, 2));
      
      if (isSuccess(result)) {
        console.log('✅ 내 명함 조회 성공:', result.data.cards.length, '개');
        console.log('📋 명함 목록:', result.data.cards.map(c => ({ cardId: c.cardId, nickname: c.nickname })));
        setMyCards(result.data.cards);
      } else {
        console.error('❌ 내 명함 조회 실패:', result.message);
        console.error('❌ 실패 상세:', result);
      }
    } catch (error: any) {
      console.error('💥 내 명함 조회 중 예외 발생:', error.message);
      console.error('💥 예외 상세:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 메인 명함 설정
  const setMainCardHandler = async (cardId: number, token: string) => {
    if (!token) {
      console.warn('로그인이 필요합니다');
      return;
    }

    try {
      const result = await setMyCardAsMain(token, cardId);
      
      if (isSuccess(result)) {
        console.log('✅ 메인 명함 설정 성공:', cardId);
        // 성공 후 UI 업데이트
        const updatedCards = myCards.map((card) => ({
          ...card,
          isMainCard: (card.cardId) === cardId,
        }));
        setMyCards(updatedCards);
      } else {
        console.error('메인 명함 설정 실패:', result.message);
      }
    } catch (error: any) {
      console.error('메인 명함 설정 실패:', error);
    }
  };

  // 로그인 상태 및 accessToken 변경 시 내 명함 로드
  useEffect(() => {
    console.log('🔐 useMyCards useEffect:', { isLoggedIn, hasToken: !!accessToken });
    if (isLoggedIn && accessToken) {
      console.log('📱 내 명함 로드 시작...');
      loadMyCards(accessToken);
    }
  }, [isLoggedIn, accessToken]);

  return {
    myCards,
    setMyCards,
    isLoading,
    loadMyCards,
    setMainCard: setMainCardHandler,
  };
}
