import { API_BASE_URL } from '@/config/api';
import { CardDetailResponse, DeleteCardResponse } from '@/types/legacy/auth_copy';

export async function fetchCardDetail(accessToken: string, cardId: number): Promise<CardDetailResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증에 실패했습니다. 다시 로그인해주세요.');
  }

  if (response.status === 404) {
    const message = await response.text();
    throw new Error('명함을 찾을 수 없습니다.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 조회 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}

export async function deleteCard(accessToken: string, cardId: number): Promise<DeleteCardResponse> {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (response.status === 401) {
    const message = await response.text();
    throw new Error(message || '인증에 실패했습니다. 다시 로그인해주세요.');
  }

  if (response.status === 404) {
    const message = await response.text();
    throw new Error('명함을 찾을 수 없습니다.');
  }

  if (!response.ok) {
    const message = await response.text();
    throw new Error(`명함 삭제 실패 (${response.status}): ${message || 'unknown error'}`);
  }

  return response.json();
}
