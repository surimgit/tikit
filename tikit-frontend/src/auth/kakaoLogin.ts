// src/auth/kakaoLogin.ts
import axios from "axios";
import { Alert } from "react-native";
import { login as kakaoSdkLogin } from "@react-native-kakao/user"; // 사용 중인 SDK에 맞게 import 조정

// --------------------
// Types (Discriminated Union)
// --------------------
export type KakaoLoginSuccess = {
  success: true;
  user: {
    userId: number;
    provider: "KAKAO";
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

// --------------------
// Token storage helpers
// --------------------
// 실제 프로젝트에서는 SecureStore/MMKV 등으로 교체 권장
// 여기서는 "Cannot find name 'saveTokens'" 방지 + 최소 동작 예시를 위해 포함
type TokensToSave = Pick<
  KakaoLoginSuccess,
  "accessToken" | "refreshToken" | "accessTokenExpiresIn" | "refreshTokenExpiresIn"
>;

export async function saveTokens(tokens: TokensToSave): Promise<void> {
  // TODO: expo-secure-store 또는 react-native-keychain 등으로 교체
  // 예시:
  // await SecureStore.setItemAsync("accessToken", tokens.accessToken);
  // await SecureStore.setItemAsync("refreshToken", tokens.refreshToken);
  // 여기서는 no-op
  return;
}

// --------------------
// Config
// --------------------
const API_BASE_URL = "http://localhost:8080"; // API 서버 기본 URL
// const API_BASE_URL = "http://10.0.2.2:8080"; // API 서버 기본 URL (에뮬레이터용)

// --------------------
// Main login flow
// --------------------
export async function kakaoLogin(): Promise<KakaoLoginResult> {
  try {
    /**
     * 1) (프론트) 카카오 로그인 수행
     * - SDK 반환 값은 사용하는 패키지에 따라 필드명이 다릅니다.
     * - 아래는 흔한 형태를 가정하고, 안전하게 토큰을 뽑습니다.
     */
    const kakaoResult: any = await kakaoSdkLogin();

    // SDK마다 token 구조가 다를 수 있어 방어적으로 처리
    const kakaoAccessToken: string | undefined =
      kakaoResult?.accessToken || kakaoResult?.token?.accessToken || kakaoResult?.access_token;

    if (!kakaoAccessToken) {
      return { success: false, error: "KAKAO_TOKEN_NOT_FOUND" };
    }

    /**
     * 2) (프론트 -> 백엔드) 카카오 accessToken 전달
     * - 백엔드는 카카오 사용자 정보 조회 / 검증 후,
     *   서비스 JWT(accessToken/refreshToken)를 발급하여 반환
     *
     * 통상 방식:
     * - Body로 { kakaoAccessToken } 전달
     * - (권장) Authorization 헤더로 "Bearer <kakaoAccessToken>" 전달도 가능하지만,
     *   이 경우 백엔드에서 "카카오 토큰"과 "서비스 토큰"을 혼동하지 않도록 설계가 중요합니다.
     */
    const res = await axios.post(
      `${API_BASE_URL}/api/v1/auth/oauth/kakao/token`,
      { kakaoAccessToken },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 15000,
      }
    );

    /**
     * 3) 백엔드 응답 파싱
     * 예시 응답(사용자께서 보여주신 형태):
     * {
     *   code:"SU", message:"OK",
     *   data:{ accessToken, refreshToken, accessTokenExpiresIn, refreshTokenExpiresIn, user:{ userId, provider } }
     * }
     */
    const payload = res.data;

    if (!payload || payload.code !== "SU" || !payload.data?.accessToken || !payload.data?.user) {
      return { success: false, error: payload?.message ?? "BACKEND_LOGIN_FAILED" };
    }

    const data = payload.data as {
      accessToken: string;
      refreshToken: string;
      accessTokenExpiresIn: number;
      refreshTokenExpiresIn: number;
      user: { userId: number; provider: "KAKAO" | string };
    };

    // 4) 토큰 저장(앱 내 유지)
    await saveTokens({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpiresIn: data.accessTokenExpiresIn,
      refreshTokenExpiresIn: data.refreshTokenExpiresIn,
    });

    // 5) Discriminated Union 성공 반환
    return {
      success: true,
      user: {
        userId: data.user.userId,
        provider: "KAKAO",
      },
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      accessTokenExpiresIn: data.accessTokenExpiresIn,
      refreshTokenExpiresIn: data.refreshTokenExpiresIn,
    };
  } catch (e: any) {
    const msg =
      e?.response?.data?.message ||
      e?.response?.data?.error ||
      e?.message ||
      "LOGIN_FAILED";
    return { success: false, error: msg };
  }
}
