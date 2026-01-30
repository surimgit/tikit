// Auth-related types

export interface LoginPayload {
  loginId: string;
  password: string;
}

export interface LoginResponse {
  id?: string;
  loginId?: string;
  name?: string;
  email?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: any;
}

export interface SignupPayload {
  loginId: string;
  password: string;
  name: string;
  email: string;
  phoneNumber: string;
  deviceUuid?: string;
}

export interface SignupResponse {
  id?: string;
  loginId?: string;
  name?: string;
  email?: string;
  phoneNumber?: string;
  accessToken?: string;
  refreshToken?: string;
  [key: string]: any;
}

export interface PasswordResetPayload {
  email: string;
  name: string;
  phoneNumber: string;
  newPassword: string;
  verifyCode: string;
}

export interface PasswordResetResponse {
  success?: boolean;
  message?: string;
  [key: string]: any;
}

export interface FindIdPayload {
  name: string;
  phoneNumber: string;
}

export interface FindIdResponse {
  maskedEmail?: string;
  [key: string]: any;
}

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

// Kakao login types
export type KakaoLoginSuccess = {
  success: true;
  user: {
    userId: number;
    provider: 'KAKAO';
  };
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number; // seconds
  refreshTokenExpiresIn: number; // seconds
};

export type KakaoLoginFail = {
  success: false;
  error: string;
};

export type KakaoLoginResult = KakaoLoginSuccess | KakaoLoginFail;

export type TokensToSave = Pick<
  KakaoLoginSuccess,
  'accessToken' | 'refreshToken' | 'accessTokenExpiresIn' | 'refreshTokenExpiresIn'
>;
