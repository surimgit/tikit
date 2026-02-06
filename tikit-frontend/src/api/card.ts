import { CardHistoryResponse } from '@/types/history';
import { API_BASE_URL } from '@/config/api';

// 명함 히스토리 조회 API
export const fetchCardHistory = async (token: string, cardId: number): Promise<CardHistoryResponse[]> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}/history`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('히스토리 조회 실패');
  }

  const json = await response.json();
  return json.data;
};