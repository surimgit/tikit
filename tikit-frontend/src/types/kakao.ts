// 카카오 로그인
export type AuthProvider = "KAKAO" | "LOCAL";
export interface KakaoLoginResponse {
	user: {
		userId: number;
		provider: AuthProvider; // 서버가 KAKAO만 준다면 "KAKAO"로 고정 가능
	};
	accessToken: string;
	refreshToken: string;
	accessTokenExpiresIn: number;
	refreshTokenExpiresIn: number;
}

export type TokensToSave = Pick<
KakaoLoginResponse,
"accessToken" | "refreshToken" | "accessTokenExpiresIn" | "refreshTokenExpiresIn"
>;

export type KakaoLoginSuccess = { success: true; data: KakaoLoginResponse };

export type KakaoLoginFail = {
	success: false;
	message: string;
	code?: string;
	errors?: Array<{ field: string; reason: string }>;
};

export type KakaoLoginResult = KakaoLoginSuccess | KakaoLoginFail;


// 카카오 로그인 사용자 요약
export interface KakaoUserSummary {
	userId: number;  // int64
	provider: AuthProvider;
}


// AUTH-08 카카오 콜백 응답 data
export interface KakaoCallbackResponse {
	accessToken: string;
	refreshToken: string;
	accessTokenExpiresIn: number; // int64
	refreshTokenExpiresIn: number; // int64
	user: KakaoUserSummary;
}


// 카카오 토큰 교환(모바일)
// AUTH-09 카카오 토큰 교환 요청
export interface KakaoTokenExchangeRequest {
	idToken?: string;
	accessToken?: string;
}


// AUTH-09 카카오 토큰 교환 응답 data
// 사용자 요약
export interface KakaoTokenExchangeItem {
		userId: number;  // int64
		provider: AuthProvider;
}


export interface KakaoTokenExchangeResponse {
		accessToken: string;
		refreshToken: string;
		accessTokenExpiresIn: number; // int64
		refreshTokenExpiresIn: number; // int64
		user: KakaoTokenExchangeItem;
}