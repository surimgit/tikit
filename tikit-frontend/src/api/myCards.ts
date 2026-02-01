import { API_BASE_URL } from '../config/api';
import { BusinessCard, CardHistoryEntry } from '../types/legacy';
import { MyCardSummary, MyCardListResponse, MyCardCreateRequest, MyCardCreateResponse } from '@/types/mycard';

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

  const rawData: any = await response.json();
  
  // 백엔드 응답 파싱: {code, data: {cards: [...], occurredAt}} 형태 처리
  let cardsArray: any[] = [];
  if (Array.isArray(rawData)) {
    cardsArray = rawData;
  } else if (rawData?.data?.cards && Array.isArray(rawData.data.cards)) {
    cardsArray = rawData.data.cards;
  } else if (rawData?.cards && Array.isArray(rawData.cards)) {
    cardsArray = rawData.cards;
  } else if (rawData?.data && Array.isArray(rawData.data)) {
    cardsArray = rawData.data;
  }

  return cardsArray.map((card) => ({
    ...card,
    id: card.cardId ?? card.id,
    exchangedAt: card.exchangedAt ? new Date(card.exchangedAt) : card.exchangedAt,
  }));
}

export async function createMyCard(accessToken: string, card: Partial<BusinessCard>): Promise<BusinessCard> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(card),
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 명함 생성 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }
  const data: BusinessCard = await response.json();
  return data;
}

export async function getMyCardById(accessToken: string, cardId: number): Promise<BusinessCard> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 명함 상세 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }
  const data: BusinessCard = await response.json();
  return data;
}

export async function updateMyCard(accessToken: string, cardId: number, card: Partial<BusinessCard>): Promise<BusinessCard> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(card),
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 명함 수정 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }
  const data: BusinessCard = await response.json();
  return data;
}

export async function deleteMyCard(accessToken: string, cardId: number): Promise<void> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`내 명함 삭제 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }
}

// 카드 변경 이력 조회
export async function fetchMyCardHistory(accessToken: string, cardId: number): Promise<CardHistoryEntry[]> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}/history`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 변경 이력 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }
  const data: any = await response.json();
  // 응답이 {data: [...] } 형태일 수 있으니 안전 파싱
  const entries: any[] = Array.isArray(data) ? data : (data?.data ?? []);
  return entries.map((e) => ({
    id: e.id ?? String(e.timestamp ?? Date.now()),
    timestamp: e.timestamp ? new Date(e.timestamp) : new Date(),
    changes: (e.changes ?? []).map((c: any) => ({
      field: c.field,
      oldValue: c.oldValue,
      newValue: c.newValue,
    })),
    snapshot: e.snapshot ?? {},
  }));
}

export async function getWalletCard(accessToken: string, cardId: number): Promise<BusinessCard> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/wallet/cards/${cardId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  const rawData: any = await response.json();
  
  // 응답 파싱
  const card = rawData?.data || rawData;
  
  return {
    ...card,
    id: card.cardId ?? card.id,
    exchangedAt: card.exchangedAt ? new Date(card.exchangedAt) : card.exchangedAt,
  };
}
