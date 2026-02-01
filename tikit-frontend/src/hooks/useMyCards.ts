import { useState, useEffect, useCallback } from 'react';
import { Alert } from 'react-native';
import { BusinessCard } from '@/types';
import { fetchMyCards, updateMyCard } from '@/api/myCards'; // ✅ API 함수 임포트
import { API_BASE_URL } from '@/config/api';

// 더미 데이터 import
import { dummyMyCards } from '@/data/dummyMyCards';

export function useMyCards(isLoggedIn: boolean, accessToken: string | null) {
  // __DEV__ 모드에서는 더미 데이터 사용, 프로덕션에서는 빈 배열
  const initialMyCards: BusinessCard[] = __DEV__ ? (dummyMyCards as BusinessCard[]) : [];
  console.log('🔍 useMyCards 초기화:', {
    __DEV__,
    dummyMyCardsLength: dummyMyCards.length,
    initialMyCardsLength: initialMyCards.length
  });
  const [myCards, setMyCards] = useState<BusinessCard[]>(initialMyCards);
  const [isLoading, setIsLoading] = useState(false);

  // 내 명함 불러오기 함수
  const loadMyCards = useCallback(async (token: string) => {
    // __DEV__ 모드에서 더미 데이터 사용 시 API 호출 스킵
    if (__DEV__ && myCards.length > 0) {
      console.log('🔧 DEV 모드: 더미 데이터 사용 중, API 호출 스킵');
      return;
    }

    try {
      setIsLoading(true);
      console.log('📥 내 명함 불러오는 중...');

      // api/myCards.ts에 있는 함수 사용 -> 파싱 로직이 거기 다 들어있음
      const data = await fetchMyCards(token);

      console.log(`✅ 명함 ${data.length}장 로드 완료`);
      setMyCards(data);
    } catch (error) {
      console.error('❌ 내 명함 로드 실패:', error);
      // 에러 시 조용히 넘어가거나, 필요하면 Alert
    } finally {
      setIsLoading(false);
    }
  }, [myCards.length]);

  // ✅ 메인 명함 설정 (API 파일에 없어서 여기서 fetch 유지하되 정리)
  const setMainCard = async (cardId: string, token?: string) => {
    const targetToken = token || accessToken;
    if (!targetToken || !API_BASE_URL) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/default`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${targetToken}`,
        },
        body: JSON.stringify({ mainCardId: cardId }),
      });

      if (!response.ok) throw new Error('메인 명함 설정 실패');

      // 성공 시 로컬 상태 즉시 업데이트 (UI 반응성 향상)
      setMyCards((prev) =>
        prev.map((card) => ({
          ...card,
          isMainCard: card.id === cardId,
        }))
      );
      
      Alert.alert('설정 완료', '대표 명함이 변경되었습니다.');
    } catch (error) {
      console.error('메인 명함 설정 오류:', error);
      Alert.alert('오류', '대표 명함을 변경하지 못했습니다.');
    }
  };

  // ✅ 명함 수정 (API 파일 활용)
  const handleUpdateCard = async (cardId: string, cardData: Partial<BusinessCard>, token: string) => {
    if (!token) return null;

    try {
      // api/myCards.ts의 updateMyCard 함수 사용
      const updatedCard = await updateMyCard(token, cardId, cardData);

      // 로컬 상태 업데이트
      setMyCards((prev) =>
        prev.map((c) => (c.id === cardId ? updatedCard : c))
      );

      console.log('✅ 명함 수정 완료:', updatedCard.id);
      return updatedCard;
    } catch (error) {
      console.error('❌ 명함 수정 실패:', error);
      Alert.alert('수정 실패', '명함 정보를 수정하지 못했습니다.');
      return null;
    }
  };

  // ✅ 일괄 업데이트 (테스트용)
  const updateAllCardsWithData = async (token: string) => {
    if (!token || myCards.length === 0) return;

    // 테스트용 샘플 데이터
    const sampleData : Partial<BusinessCard>[] = [
      { designType: 'purple', company: 'SSAFY', position: '프론트엔드 개발자' },
      { designType: 'red', company: 'Samsung', position: 'Software Engineer' },
      { designType: 'blue', company: 'Kakao', position: 'Backend Developer' },
      { designType: 'green', company: 'Naver', position: 'Fullstack Dev' },
    ];

    try {
      console.log('🔄 일괄 업데이트 시작...');
      
      // 순차적으로 업데이트 진행
      for (let i = 0; i < Math.min(myCards.length, sampleData.length); i++) {
        const card = myCards[i];
        if (card.id) {
          await handleUpdateCard(card.id, sampleData[i], token);
        }
      }
      
      Alert.alert('완료', '모든 명함이 테스트 데이터로 업데이트되었습니다.');
      // 확실한 동기화를 위해 다시 로드
      loadMyCards(token);
    } catch (error) {
      console.error('일괄 업데이트 실패:', error);
    }
  };

  // 🔄 로그인 상태나 토큰이 변경되면 자동으로 명함 불러오기
  useEffect(() => {
    if (isLoggedIn && accessToken) {
      loadMyCards(accessToken);
    } else if (!__DEV__) {
      // 프로덕션 모드에서만 로그아웃 시 명함 비우기
      // DEV 모드에서는 더미 데이터 유지
      setMyCards([]);
    }
  }, [isLoggedIn, accessToken, loadMyCards]);

  return {
    myCards,
    setMyCards, // 필요 시 수동 상태 변경
    isLoading,
    loadMyCards, // 수동 새로고침용
    setMainCard,
    updateCard: handleUpdateCard, // 이름 맞춰줌
    updateAllCardsWithData,
    refreshMyCards: () => accessToken && loadMyCards(accessToken), // 간편 새로고침 함수 추가
  };
}