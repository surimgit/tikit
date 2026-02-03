// AUTH-02 로컬 로그인 요청
export interface LoginRequest {
  loginId: string;  // [0, 50] characters
  password: string;
}


// AUTH-02 로컬 로그인 응답
// ApiResponse<LoginResponse>의 data 필드
export interface LoginResponse extends TokenPair {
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


// 일반 회원가입 응답
// ApiResponse<SignUpResponse>의 data 필드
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
// AUTH-03 토큰 재발급 응답/로컬 로그인 응답 data
// 로컬 로그인 응답은 LoginResponse extends TokenPair로
// LoginResponse를 이용해 명시적으로 사용하기 편하게 정의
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


// api.ts의 SimpleResultResponse로 대체
// export interface PasswordResetSuccessResponse {
//   result: string;
// }


// 아이디 찾기
// AUTH-05 아이디 찾기 요청
export interface FindIdRequest {
  name: string;
  phoneNumber: string;
}


// AUTH-05 아이디 찾기 응답
// ApiResponse<FindIdResponse>의 data 필드
export interface FindIdResponse {
  emailMasked: string;
}