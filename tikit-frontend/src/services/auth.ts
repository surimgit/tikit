import { apiFetch } from "@/utils/http";
import type {
    KakaoCallbackResponse,
    KakaoTokenExchangeRequest,
    KakaoTokenExchangeResponse
} from "@/types/kakao";
import type {
    LoginRequest,
    LoginResponse,
    RefreshRequest,
    SignUpRequest,
    SignUpResponse,
    TokenPair,
    PasswordResetRequest,
    FindIdRequest,
    FindIdResponse,
} from "@/types/auth";
import { SimpleResultResponse } from "@/types/api";


// 카카오 로그인 시작
export type StartKakaoLoginParams = {
    redirectUri: string;
    state?: string;
    scope?: string;
    prompt?: string;
};
export const startKakaoLogin = (params: StartKakaoLoginParams) =>
  apiFetch<SimpleResultResponse>("/api/v1/auth/kakao/login", {
    method: "GET",
    params,
  });


// 카카오 콜백 처리
export type HandleKakaoCallbackParams = {
    code?: string;
    state?: string;
    error?: string;
    errorDescription?: string;
};
export const handleKakaoCallback = (params?: HandleKakaoCallbackParams) =>
  apiFetch<KakaoCallbackResponse>("/api/v1/auth/kakao/callback", {
    method: "GET",
    params,
  });


// 일반 회원가입
export const signUp = (data: SignUpRequest) =>
  apiFetch<SignUpResponse>("/api/v1/auth/signup", {
    method: "POST",
    body: JSON.stringify(data),
  });


// 토큰 재발급
export const refreshToken = (data: RefreshRequest) =>
  apiFetch<TokenPair>("/api/v1/auth/refresh", {
    method: "POST",
    body: JSON.stringify(data),
  });


// 비밀번호 재설정
export const resetPassword = (data: PasswordResetRequest) =>
  apiFetch<SimpleResultResponse>("/api/v1/auth/password/reset", {
    method: "POST",
    body: JSON.stringify(data),
  });


// 카카오 토큰 교환(모바일)
export const exchangeKakaoToken = (data: KakaoTokenExchangeRequest) =>
  apiFetch<KakaoTokenExchangeResponse>("/api/v1/auth/kakao/exchange-token", {
    method: "POST",
    body: JSON.stringify(data),
  });


// 로그아웃
export const logout = () =>
  apiFetch<SimpleResultResponse>("/api/v1/auth/logout", {
    method: "POST",
  });


// 로컬 로그인
export const login = (data: LoginRequest) =>
  apiFetch<LoginResponse>("/api/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });


// 아이디 찾기
export const findId = (data: FindIdRequest) =>
  apiFetch<FindIdResponse>("/api/v1/auth/find-id", {
    method: "POST",
    body: JSON.stringify(data),
  });