// 공통 타입 정의

// 단순 처리 결과 응답 data
export interface SimpleResultResponse {
  result: string;
}


<<<<<<< HEAD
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
=======
// 모든 REST API의 공통 응답 포맷
export interface ApiResponse<T> {
  code: 'SU';
>>>>>>> 4b912047f9b551882a09afbe18debfdd3a5ec93a
  message: string;
  data?: T;
}


// 필드 단위 오류 정보
export interface ErrorFieldError {
  field: string;
  reason: string;
}


// 표준 에러 응답 포맷
export interface ErrorResponse {
  code: string;
  message: string;
  errors?: ErrorFieldError[];
}