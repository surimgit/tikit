import { API_BASE_URL } from '../config/api';
import { BusinessCard } from '@/types';
import { WalletCardResponse, WalletCardListResponse } from '@/types/api';

/**
 * GET /api/v1/wallet/cards
 * 받은 명함 목록을 조회합니다.
 *
 * @param accessToken - 사용자 인증 토큰
 * @returns 받은 명함 목록
 */
export async function fetchWalletCards(accessToken: string): Promise<BusinessCard[]> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다. EXPO_PUBLIC_API_BASE를 확인하세요.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/wallet/cards`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`받은 명함 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  const data = await response.json();
  
  const rawCards: any[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.data?.cards)
      ? data.data.cards
      : Array.isArray(data?.cards)
        ? data.cards
        : Array.isArray(data?.data)
          ? data.data
          : [];

  // API 응답을 BusinessCard 형식으로 변환
  const cards: BusinessCard[] = rawCards.map((card: WalletCardResponse & Record<string, any>) => ({
    id: card.cardId ?? card.id,
    name: card.ownerName ?? card.name ?? card.cardName ?? card.nickname ?? '',
    company: card.ownerCompany ?? card.company ?? card.organization ?? '',
    position: card.ownerPosition ?? card.position ?? '',
    email: card.ownerEmail ?? card.email ?? '',
    phone: card.ownerPhone ?? card.phone ?? '',
    address: card.ownerAddress ?? card.address ?? '',
    exchangedAt: card.receivedAt
      ? new Date(card.receivedAt)
      : card.exchangedAt
        ? new Date(card.exchangedAt)
        : undefined,
    location: card.metLocation
      ? {
          lat: card.metLocation.latitude,
          lng: card.metLocation.longitude,
          address: card.metLocation.address,
        }
      : card.location
        ? {
            lat: card.location.latitude ?? card.location.lat,
            lng: card.location.longitude ?? card.location.lng,
            address: card.location.address,
          }
        : undefined,
    notes: card.memo ?? card.notes ?? '',
    tags: card.tags ?? [],
  }));

  return cards;
}

/**
 * GET /api/v1/wallet/cards/{cardId}
 * 받은 명함의 상세 정보를 조회합니다.
 *
 * @param accessToken - 사용자 인증 토큰
 * @param cardId - 명함 ID (number)
 * @returns 명함 상세 정보
 */

/**
 * GET /api/v1/wallet/search?query=...
 * 받은 명함들을 검색합니다 (AI Semantic Search).
 */
export async function searchWallet(accessToken: string, query: string): Promise<BusinessCard[]> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다.');
  }

  // 검색어가 없으면 전체 목록 조회
  if (!query) {
    return fetchWalletCards(accessToken);
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/wallet/search?query=${encodeURIComponent(query)}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    throw new Error('인증이 만료되었습니다.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`검색 실패 (${response.status}): ${message}`);
  }

  const data = await response.json();
  
  // 응답 구조 대응
  const rawCards: any[] = Array.isArray(data)
    ? data
    : Array.isArray(data?.data)
      ? data.data
      : [];

  return rawCards.map(mapToBusinessCard);
}

export async function fetchWalletCardDetail(
  accessToken: string,
  cardId: number
): Promise<BusinessCard> {
  if (!API_BASE_URL) {
    throw new Error('API base URL이 설정되지 않았습니다.');
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/wallet/cards/${cardId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    throw new Error('인증이 만료되었습니다. 다시 로그인해주세요.');
  }

  if (response.status === 404) {
    throw new Error('명함을 찾을 수 없습니다.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 조회 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
  }

  const data = await response.json();
  const card = (data?.data ?? data) as WalletCardResponse & Record<string, any>;

  return {
    id: card.cardId ?? card.id,
    name: card.ownerName ?? card.name ?? card.cardName ?? card.nickname ?? '',
    company: card.ownerCompany ?? card.company ?? card.organization ?? '',
    position: card.ownerPosition ?? card.position ?? '',
    email: card.ownerEmail ?? card.email ?? '',
    phone: card.ownerPhone ?? card.phone ?? '',
    address: card.ownerAddress ?? card.address ?? '',
    exchangedAt: card.receivedAt
      ? new Date(card.receivedAt)
      : card.exchangedAt
        ? new Date(card.exchangedAt)
        : undefined,
    location: card.metLocation
      ? {
          lat: card.metLocation.latitude,
          lng: card.metLocation.longitude,
          address: card.metLocation.address,
        }
      : card.location
        ? {
            lat: card.location.latitude ?? card.location.lat,
            lng: card.location.longitude ?? card.location.lng,
            address: card.location.address,
          }
        : undefined,
    notes: card.memo ?? card.notes ?? '',
    tags: card.tags ?? [],
  };
}

function mapToBusinessCard(card: any): BusinessCard {
  return {
    id: card.cardId ?? card.id,
    name: card.ownerName ?? card.name ?? card.cardName ?? card.nickname ?? '',
    company: card.ownerCompany ?? card.company ?? card.organization ?? '',
    position: card.ownerPosition ?? card.position ?? '',
    email: card.ownerEmail ?? card.email ?? '',
    phone: card.ownerPhone ?? card.phone ?? '',
    address: card.ownerAddress ?? card.address ?? '',
    exchangedAt: card.receivedAt
      ? new Date(card.receivedAt)
      : card.exchangedAt
        ? new Date(card.exchangedAt)
        : undefined,
    location: card.metLocation
      ? {
          lat: card.metLocation.latitude,
          lng: card.metLocation.longitude,
          address: card.metLocation.address,
        }
      : card.location
        ? {
            lat: card.location.latitude ?? card.location.lat,
            lng: card.location.longitude ?? card.location.lng,
            address: card.location.address,
          }
        : undefined,
    notes: card.memo ?? card.notes ?? '',
    tags: card.tags ?? [],
  };
}
