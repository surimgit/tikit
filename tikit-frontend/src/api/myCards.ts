import { API_BASE_URL } from '../config/api';
import { BusinessCard } from '../types';

// 백엔드에서 실제 들어오는 데이터 모양
interface BackendCardData {
  cardId: number;
  nickname: string;
  cardEmail: string;
  personPhone: string;
  companyPhone: string | null;
  faxNum: string | null;
  position: string;
  organization: string;
  profileImageUrl: string | null;
  isMainCard: boolean;
  isPublic: boolean;
  cardType?: string | null;
  designType?: string; 
}

export async function fetchMyCards(accessToken: string): Promise<BusinessCard[]> {
  if (!API_BASE_URL) throw new Error('API URL 설정 오류');

  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) throw new Error('내 명함 조회 실패');

  const rawData: any = await response.json();
  
  // 1. 데이터 배열 안전하게 꺼내기
  let list: BackendCardData[] = [];
  if (Array.isArray(rawData)) {
    list = rawData;
  } else if (Array.isArray(rawData?.data)) {
    list = rawData.data;
  }

  // 2. 프론트엔드용으로 예쁘게 변환 (매핑)
  return list.map((item, index) => {
    // 디자인 정보가 없으면, 순서대로 색깔 자동 지정 (보라 -> 파랑 -> 초록...)
    const defaultDesigns = ['purple', 'blue', 'green', 'orange', 'pink'];
    const safeDesign = item.designType || defaultDesigns[index % defaultDesigns.length];

    return {
      id: String(item.cardId),          // cardId -> id
      name: item.nickname || '이름 없음', // nickname -> name
      company: item.organization || '',   // organization -> company
      department: '', 
      position: item.position || '',
      email: item.cardEmail || '',
      phone: item.personPhone || '',
      avatarUrl: item.profileImageUrl || undefined,
      isMainCard: item.isMainCard,
      
      // 🚨 핵심: 디자인 타입 강제 주입!
      designType: safeDesign as any, 
      
      // 나머지 필수값 채우기
      tags: [], 
      viewCount: 0,
      sharedWith: [],
      history: [],
      introduction: '',
      links: [],
      address: '',
      fax: item.faxNum || '',
    };
  });
}

// ... (createMyCard, updateMyCard 등 나머지 함수들은 기존 코드 유지) ...
// (만약 기존 코드가 없으시다면 아래에 필요한 함수들을 추가해 드릴 수 있습니다.)
// 아래는 최소한의 에러 방지를 위한 껍데기 함수들입니다. (기존에 구현하셨다면 지우세요)

export async function createMyCard(accessToken: string, card: Partial<BusinessCard>): Promise<BusinessCard> {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(card),
  });
  if (!response.ok) throw new Error('생성 실패');
  return response.json();
}

export async function updateMyCard(accessToken: string, cardId: string, card: Partial<BusinessCard>): Promise<BusinessCard> {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify(card),
  });
  if (!response.ok) throw new Error('수정 실패');
  return response.json();
}

export async function deleteMyCard(accessToken: string, cardId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/v1/my-cards/${cardId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!response.ok) throw new Error('삭제 실패');
}