// Auth-related types
export interface CardDetailResponse {
  cardId: number;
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
  isMainCard: boolean;
  occurredAt: string;
  [key: string]: any;
}

export interface ErrorResponse {
  code: string;
  message: string;
  errors?: Array<{
    field: string;
    reason: string;
  }>;
}

export interface DeleteCardResponse {
  cardId: number;
  occurredAt: string;
}

export interface FCMTokenPayload {
  fcmToken: string;
  platform: 'ANDROID' | 'IOS';
  deviceId: string;
}

export interface FCMTokenResponse {
  message?: string;
  [key: string]: any;
}

export interface MyInfoResponse {
  userId: number;
  loginId: string;
  email: string;
  name: string;
  phoneNumber: string;
  provider: string;
  deviceUuid: string;
  isAdmin: boolean;
  occurredAt: string;
  [key: string]: any;
}

export interface UpdateMyInfoRequest {
  name?: string;
  phoneNumber?: string;
  deviceUuid?: string;
  [key: string]: any;
}