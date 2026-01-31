// AUTH-02 로컬 로그인 요청
export interface LoginRequest {
  loginId: string;  // [0, 50] characters
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number; // seconds
  refreshTokenExpiresIn: number; // seconds
}


// 일반 회원가입
export interface SignUpRequest {
  loginId: string;  // [0, 50] characters
  password: string;
  name: string; // [0, 50] characters
  email: string;    // email format, [0, 100] characters
  phoneNumber: string;  // [0, 20] characters
  deviceUuid?: string;  // [0, 100] characters
}


export interface SignUpResponse {
  userId: number;   // int64
  loginId: string;
  email: string;    // email format, [0, 100] characters
  name: string; // [0, 50] characters
}


// 토큰 재발급
// AUTH-03 토큰 재발급 요청
export interface RefreshRequest {
  refreshToken: string;
}


// Access/Refresh 토큰 페어
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessTokenExpiresIn: number; // seconds
  refreshTokenExpiresIn: number; // seconds
}


// 비밀번호 재설정
// AUTH-06 비밀번호 재설정 요청
export interface PasswordResetRequest {
  email: string;
  name: string;
  phoneNumber: string;
  newPassword: string;
  verifyCode?: string;
}


export interface PasswordResetSuccessResponse {
  result: string;
}


export interface PasswordResetErrorItem {
  field: string;
  reason: string;
}


export interface PasswordResetErrorResponse {
  code: string;
  message: string;
  errors?: PasswordResetErrorItem[];
}


// 로그아웃
export interface LogoutSuccessItem {
  roomId: number;
  name: string;
}


export interface LogoutSuccessResponse {
  code: string;
  message: string;
  data: LogoutSuccessItem;
}


export interface LogoutErrorItem {
  field: string;
  reason: string;
}


export interface LogoutErrorResponse {
  code: string;
  message: string;
  errors?: LogoutErrorItem[];
}


// 아이디 찾기
// AUTH-05 아이디 찾기 요청
export interface FindIdRequest {
  name: string;
  phoneNumber: string;
}


// AUTH-05 아이디 찾기 응답 data
export interface FindIdResponse {
  emailMasked: string;
}