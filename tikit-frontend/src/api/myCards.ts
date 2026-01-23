import { API_BASE_URL } from '../config/api';
import { BusinessCard } from '../types';

export async function fetchMyCards(accessToken: string): Promise<BusinessCard[]> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증이 만료되었습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 명함 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  const data: BusinessCard[] = await response.json();
  return data.map((card) => ({
    ...card,
    exchangedAt: card.exchangedAt ? new Date(card.exchangedAt) : card.exchangedAt,
  }));
}
