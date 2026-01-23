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
    if (!accessToken) return;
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
      const cardsArray = Array.isArray(data) ? data : data.cards || data.data || [];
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

  // 로그인 상태 및 accessToken 변경 시 내 명함 로드
  useEffect(() => {
    if (isLoggedIn && accessToken) {
      loadMyCards(accessToken);
    }
  }, [isLoggedIn, accessToken]);

  return {
    myCards,
    setMyCards,
    isLoading,
    loadMyCards,
    setMainCard,
  };
}
