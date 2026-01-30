import { useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { BusinessCard } from '@/types';
import { API_BASE_URL } from '@/config/api';

export function useMyCards(isLoggedIn: boolean, accessToken: string | null) {
  const [myCards, setMyCards] = useState<Partial<BusinessCard>[]>([
    {
      name: '홍길동',
      company: 'Smart Connect',
      position: '프로덕트 매니저',
      sharedWith: [],
      history: [],
    },
    {
      name: '홍길동',
      company: '서울대학교',
      position: '컴퓨터공학과 3학년',
      sharedWith: [],
      history: [],
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  // 내 명함 목록 조회
  const loadMyCards = async (accessToken: string) => {
    console.log('📥 loadMyCards 호출됨');
    if (!accessToken) {
      console.log('❌ accessToken이 없습니다');
      return;
    }
    if (!API_BASE_URL) {
      console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 더미 데이터를 사용합니다.');
      return;
    }

    try {
      setIsLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(`내 명함 조회 실패: ${response.status} ${message}`);
      }

      const data = await response.json();
      console.log('📊 API 응답:', JSON.stringify(data, null, 2));
      
      // 백엔드 응답 구조: {code, data: {cards: [...]}}
      let cardsArray: any[] = [];
      if (Array.isArray(data)) {
        cardsArray = data;
      } else if (data?.data?.cards && Array.isArray(data.data.cards)) {
        // ✅ data.data.cards 추출
        cardsArray = data.data.cards;
      } else if (data?.cards && Array.isArray(data.cards)) {
        cardsArray = data.cards;
      } else if (Array.isArray(data?.data)) {
        cardsArray = data.data;
      }
      
      console.log('🎫 파싱된 명함 배열:', JSON.stringify(cardsArray, null, 2));
      setMyCards(cardsArray);
      console.log('내 명함 조회 성공:', cardsArray);
    } catch (error: any) {
      console.error('내 명함 조회 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // 메인 명함 설정
  const setMainCard = async (cardId: string, accessToken?: string) => {
    const token = accessToken;
    if (!token) {
      Alert.alert('로그인이 필요합니다');
      return;
    }

    if (!API_BASE_URL) {
      Alert.alert('API 설정을 찾을 수 없습니다');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/default`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ mainCardId: cardId }),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(`메인 명함 설정 실패: ${response.status} ${message}`);
      }

      // 성공 후 UI 업데이트
      const updatedCards = myCards.map((card) => ({
        ...card,
        isMainCard: card.id === cardId,
      }));
      setMyCards(updatedCards);

      Alert.alert('성공', '메인 명함이 설정되었습니다.');
      console.log('메인 명함 설정 성공:', cardId);
    } catch (error: any) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      Alert.alert('실패', message);
      console.error('메인 명함 설정 실패:', error);
    }
  };

  // 명함 수정
  const updateCard = async (cardId: string, cardData: Partial<BusinessCard>, accessToken: string) => {
    if (!accessToken) {
      Alert.alert('로그인이 필요합니다');
      return null;
    }

    if (!API_BASE_URL) {
      Alert.alert('API 설정을 찾을 수 없습니다');
      return null;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(cardData),
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(`명함 수정 실패: ${response.status} ${message}`);
      }

      const updatedCard = await response.json();
      
      const updatedCards = myCards.map((card) =>
        (card.id === cardId || (card as any).cardId === cardId) ? updatedCard : card
      );
      setMyCards(updatedCards);
      
      console.log('✅ 명함 수정 성공:', updatedCard);
      return updatedCard;
    } catch (error: any) {
      const message = error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.';
      Alert.alert('실패', message);
      console.error('❌ 명함 수정 실패:', error);
      return null;
    }
  };

  // 모든 명함 일괄 업데이트
  const updateAllCardsWithData = async (accessToken: string) => {
    if (!accessToken) {
      Alert.alert('로그인이 필요합니다');
      return;
    }

    if (myCards.length === 0) {
      Alert.alert('명함이 없습니다');
      return;
    }

    const sampleData = [
      { designType: 'purple', company: 'SSAFY', organization: 'SSAFY', position: '프론트엔드 개발자' },
      { designType: 'red', company: '삼성전자', organization: '삼성전자', position: '소프트웨어 엔지니어' },
      { designType: 'blue', company: '카카오', organization: '카카오', position: '백엔드 개발자' },
      { designType: 'green', company: '네이버', organization: '네이버', position: '풀스택 개발자' },
    ];

    try {
      console.log('🔄 명함 일괄 업데이트 시작...');
      
      for (let i = 0; i < Math.min(myCards.length, sampleData.length); i++) {
        const card = myCards[i];
        const cardId = (card as any).cardId || card.id;
        
        if (!cardId) {
          console.warn(`⚠️ 명함 ${i}에 ID가 없습니다`);
          continue;
        }

        console.log(`📝 명함 ${i + 1} 업데이트 중... (ID: ${cardId})`);
        await updateCard(cardId, sampleData[i], accessToken);
      }

      Alert.alert('완료', '모든 명함이 업데이트되었습니다!');
      console.log('✅ 일괄 업데이트 완료');
      
      await loadMyCards(accessToken);
    } catch (error) {
      console.error('❌ 일괄 업데이트 실패:', error);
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
    setMainCard,
    updateCard,
    updateAllCardsWithData,
  };
}
