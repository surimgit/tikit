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

export const fetchWalletCardHistory = async (token: string, targetCardId: number): Promise<CardHistoryResponse[]> => {
  const response = await fetch(`${API_BASE_URL}/api/v1/wallet/cards/${targetCardId}/history`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    console.error(`fetchWalletCardHistory Error: ${response.status} ${response.statusText}`);
    const errText = await response.text();
    console.error(`Error details: ${errText}`);

    // 403 Forbidden (비공개) 처리
    if (response.status === 403) {
      throw new Error('비공개 명함입니다.');
    }
    throw new Error(`상대방 명함 히스토리 조회 실패 (Status: ${response.status})`);
  }

  const json = await response.json();
  return json.data;
};