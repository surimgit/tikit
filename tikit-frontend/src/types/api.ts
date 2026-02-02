/**
 * API 요청/응답 타입들
 * 모든 API 관련 타입은 여기서 관리합니다.
 */

// ============================================
// Wallet (받은 명함) API
// ============================================
export interface WalletCardResponse {
  cardId: number;
  ownerName: string;
  ownerCompany: string;
  ownerPosition: string;
  ownerEmail?: string;
  ownerPhone?: string;
  ownerAddress?: string;
  receivedAt: string;
  metLocation?: {
    latitude: number;
    longitude: number;
    address: string;
  };
  memo?: string;
  tags?: string[];
}

export interface WalletCardListResponse {
  cards: WalletCardResponse[];
}

// ============================================
// My Cards (내 명함) API
// ============================================
export interface MyCardSummary {
  cardId: number;
  cardType: string;
  nickname: string;
  cardEmail: string;
  personPhone: string;
  companyPhone: string;
  faxNum: string;
  position: string;
  organization: string;
  profileImageUrl: string;
  isMainCard: boolean;
  isPublic: boolean;
}

export interface MyCardListResponse {
  cards: MyCardSummary[];
  occurredAt: string;
}

export interface MyCardCreateRequest {
  cardType: string;
  nickname: string;
  cardEmail: string;
  personPhone: string;
  companyPhone: string;
  faxNum: string;
  position: string;
  organization: string;
  address: string;
  webUrl: string;
  introduction: string;
  profileImageUrl: string;
  designTemplate: number;
  isPublic: boolean;
}

export interface MyCardCreateResponse {
  cardId: number;
  cardType: string;
  nickname: string;
  cardEmail: string;
  personPhone: string;
  companyPhone: string;
  faxNum: string;
  position: string;
  organization: string;
  profileImageUrl: string;
  isMainCard: boolean;
  isPublic: boolean;
}

// ============================================
// Exchange API
// ============================================
export interface ExchangeSessionCreateRequest {
  partnerUserId: number;
  myCardId: number;
  partnerCardId: number;
  placeName?: string;
  placeAddr?: string;
  lat?: number;
  lng?: number;
  kakaoPlaceId?: string;
}

export interface ExchangeSessionCreateResponse {
  status: string;
  confirmedAt: string;
}

export interface ExchangeConfirmRequest {
  sessionId: string;
  myUserId: number;
  partnerUserId: number;
}

export interface ExchangeConfirmResponse {
  exchangeId: string;
  sessionId: string;
  exchangedAt: string;
}

// ============================================
// Notifications API
// ============================================
export interface NotificationResponse {
  id: number | string;
  notificationId?: number;
  type: string;
  title: string;
  message: string;
  cardId: number;
  cardName: string;
  timestamp: string;
  isRead: boolean;
  changeDetails?: {
    field: string;
    oldValue: string;
    newValue: string;
  }[];
}

