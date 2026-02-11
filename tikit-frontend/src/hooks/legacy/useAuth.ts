import { useCallback, useState } from 'react';
import Toast from 'react-native-toast-message';
import { login as kakaoLogin, logout as kakaoLogout } from '@react-native-kakao/user';
import { login as normalLoginApi, logout as logoutApi, exchangeKakaoToken } from '@/services/auth';
import { getMyInfo, updateMyInfo } from '@/services/user';
import { registerOrUpdateFCMToken } from '@/services/fcm';
import { isSuccess } from '@/utils/http';
import { FCMTokenRequest } from '@/types/fcm';
import { API_BASE_URL } from '@/config/api';
import { saveTokens, clearTokens } from '@/auth/tokenStorage';

export interface UserInfo {
    id?: number;
    userId?: number;
    loginId?: string;
    nickname?: string;
    name?: string;
    email?: string;
    phoneNumber?: string;
    provider?: string;
    deviceUuid?: string;
    isAdmin?: boolean;
    occurredAt?: string;
    profileImageUrl?: string;
}

export const useAuth = () => {
    // 인증 상태
    const [isLoggedIn, setIsLoggedIn] = useState(false); // 로그인 여부
    const [userInfo, setUserInfo] = useState<UserInfo | null>(null); // 사용자 정보
    const [isLoading, setIsLoading] = useState(false); // 로그인/로그아웃 처리 중 여부
    const [loginType, setLoginType] = useState<'kakao' | 'normal' | null>(null); // 로그인 방식 (카카오/일반)
    const [accessToken, setAccessToken] = useState<string | null>(null); // JWT 액세스 토큰
    const [refreshToken, setRefreshToken] = useState<string | null>(null); // JWT 리프레시 토큰

    // JWT idToken 디코딩 (Base64URL 처리 포함)
    // 사용자 정보 출력시 사용 (ex : 닉네임님 환영합니다.)
    const decodeIdToken = (idToken: string): any => {
        const payload = idToken.split('.')[1];
        let base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
        const pad = base64.length % 4;
        if (pad) {
            if (pad === 1) throw new Error('Invalid base64 string');
            base64 += new Array(5 - pad).join('=');
        }
        return JSON.parse(decodeURIComponent(escape(atob(base64))));
    };

    const loadMyInfo = async (tokenOverride?: string) => {
        const tokenToUse = tokenOverride || accessToken;

        if (!tokenToUse) {
            throw new Error('액세스 토큰이 없습니다. 다시 로그인해주세요.');
        }

        console.log('내 정보 조회 시작, 토큰:', tokenToUse ? '있음' : '없음');
        const response = await getMyInfo(tokenToUse);
        console.log('내 정보 조회 API 응답:', response);

        if (!isSuccess(response)) {
            throw new Error(response.message || '내 정보 조회에 실패했습니다.');
        }

        const profile = response.data;
        const mapped: UserInfo = {
            userId: profile.userId,
            loginId: profile.loginId,
            nickname: profile.name || profile.loginId,
            name: profile.name,
            email: profile.email,
            phoneNumber: profile.phoneNumber,
            provider: profile.provider,
            deviceUuid: profile.deviceUuid,
            isAdmin: profile.isAdmin,
            occurredAt: profile.occurredAt,
            profileImageUrl: profile.profileImageUrl,
        };

        console.log('매핑된 사용자 정보:', mapped);
        setUserInfo(mapped);
        return mapped;
    };

    const registerFCMToken = useCallback(async (fcmToken: string, platform: 'ANDROID' | 'IOS', deviceUuid: string) => {
        if (!accessToken) {
            console.warn('액세스 토큰이 없어 FCM 토큰을 등록할 수 없습니다.');
            Toast.show({
                type: 'error',
                text1: '오류',
                text2: '액세스 토큰이 없어 FCM 토큰을 등록할 수 없습니다.',
            });
            return;
        }

        try {
            const payload: FCMTokenRequest = { fcmToken, platform, deviceUuid };
            const response = await registerOrUpdateFCMToken(accessToken, payload);
            if (isSuccess(response)) {
                console.log('FCM 토큰 등록 성공:', response.data);
                return response.data;
            } else {
                console.error('FCM 토큰 등록 실패:', response.message);
            }
        } catch (error: any) {
            console.error('FCM 토큰 등록 실패:', error);
        }
    }, [accessToken]);

    const expireExistingSession = async () => {
        if (!accessToken) return;

        try {
            const response = await logoutApi();
            if (!isSuccess(response)) {
                console.warn('기존 토큰 만료 처리 실패:', response.message);
                Toast.show({
                    type: 'error',
                    text1: '오류',
                    text2: '기존 토큰 만료 처리에 실패했습니다.',
                });
            }
        } catch (error) {
            console.warn('기존 토큰 만료 처리 실패:', error);
        }
    };

    // 백엔드로 카카오 토큰 전송 (레거시 방식)
    const sendTokenToBackend = async (accessToken: string, refreshToken: string) => {
        try {
            console.log('📤 [백엔드 토큰 전송] 시작');
            console.log('📤 [백엔드 토큰 전송] URL:', `${API_BASE_URL}/api/v1/auth/oauth/kakao/token`);

            const response = await fetch(`${API_BASE_URL}/api/v1/auth/oauth/kakao/token`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    accessToken,
                    refreshToken,
                }),
            });

            console.log('📥 [백엔드 토큰 전송] 응답 상태:', response.status);

            if (!response.ok) {
                const errorData = await response.text();
                console.error('❌ [백엔드 토큰 전송] 오류:', response.status, errorData);
                throw new Error(`백엔드 오류 (${response.status}): ${errorData}`);
            }

            const data = await response.json();
            console.log('✅ [백엔드 토큰 전송] 성공');
            return data;
        } catch (error: any) {
            console.error('❌ [백엔드 토큰 전송] 실패:', error.message);
            throw error;
        }
    };

    // 기본 카카오 로그인
    const handleLogin = async () => {
        try {
            console.log('🕵️ [DEBUG] handleLogin 함수 진입');
            setIsLoading(true);
            await expireExistingSession();
            console.log('🔐 [카카오 로그인] 시작 - Native Module 호출 시도');
            
            if (!kakaoLogin) {
                console.error('❌ [카카오 로그인] kakaoLogin 함수가 undefined입니다! 패키지 import를 확인하세요.');
                return false;
            }

            // 1. 카카오 SDK 로그인
            console.log('🕵️ [DEBUG] kakaoLogin() 호출 직전...');
            const token = await kakaoLogin();
            console.log('🔐 [카카오 로그인] SDK 성공 - 토큰 수신 완료');

            // 2. 백엔드로 토큰 전송
            const backendData = await sendTokenToBackend(token.accessToken, token.refreshToken);
            console.log('🔐 [카카오 로그인] 백엔드 응답:', backendData);

            // 3. JWT 토큰 저장
            if (backendData.data?.idToken) {
                const decoded = decodeIdToken(backendData.data.idToken);
                setUserInfo({
                    userId: decoded.userId,
                    nickname: decoded.nickname || decoded.name,
                    name: decoded.name,
                    email: decoded.email,
                });
            }

            const newAccessToken = backendData.data?.accessToken;
            const newRefreshToken = backendData.data?.refreshToken;

            setAccessToken(newAccessToken || null);
            setRefreshToken(newRefreshToken || null);
            
            if (newAccessToken && newRefreshToken) {
                await saveTokens(newAccessToken, newRefreshToken);
            }
            
            // 4. 최신 사용자 정보 조회 (프로필 동기화)
            if (newAccessToken) {
                try {
                    await loadMyInfo(newAccessToken);
                } catch (err) {
                    console.error('내 정보 조회 실패 (handleLogin):', err);
                }
            }

            setIsLoggedIn(true);
            setLoginType('kakao');

            Toast.show({
                type: 'success',
                text1: '로그인 성공',
                text2: '카카오 로그인에 성공했습니다.',
            });
            return true;
        } catch (error: any) {
            console.error('❌ [카카오 로그인] 실패:', error);
            Toast.show({
                type: 'error',
                text1: '로그인 실패',
                text2: error.message || '로그인 중 오류가 발생했습니다.',
            });
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    // 카카오 간편 로그인
    const handleSimpleLogin = async () => {
        return handleLogin(); // 동일한 로직 사용
    };

    // 일반 로그인
    const handleNormalLogin = async (loginId: string, password: string) => {
        try {
            setIsLoading(true);

            await expireExistingSession();

            const response = await normalLoginApi({ loginId, password });

            console.log('일반 로그인 응답:', response);

            if (!isSuccess(response)) {
                throw new Error(response.message || '로그인에 실패했습니다.');
            }

            console.log('일반 로그인 성공:', response.data);
            const responseData = response.data;

            console.log('일반 로그인 accessToken:', responseData.accessToken);

            setAccessToken(responseData.accessToken || null);
            setRefreshToken(responseData.refreshToken || null);
            if (responseData.accessToken && responseData.refreshToken) {
                await saveTokens(responseData.accessToken, responseData.refreshToken);
            }

            let resolvedUserInfo: UserInfo | null = null;

            if (responseData.accessToken) {
                try {
                    resolvedUserInfo = await loadMyInfo(responseData.accessToken);
                } catch (err) {
                    console.error('내 정보 조회 실패 (handleNormalLogin):', err);
                    Toast.show({
                        type: 'error',
                        text1: '경고',
                        text2: '사용자 정보를 불러올 수 없습니다. 일부 기능이 제한될 수 있습니다.',
                    });
                }
            }

            setIsLoggedIn(true);
            setLoginType('normal');

            Toast.show({
                type: 'success',
                text1: '로그인 성공',
                text2: `${resolvedUserInfo?.nickname || resolvedUserInfo?.name || '사용자'}님, 환영합니다!`,
            });
            return true;
        } catch (error: any) {
            console.error('일반 로그인 실패:', error);
            Toast.show({
                type: 'error',
                text1: '로그인 실패',
                text2: error.message || '로그인 중 오류가 발생했습니다.',
            });
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    // 통합 로그아웃
    const handleLogout = async () => {
        try {
            setIsLoading(true);

            // 1. 서버에 로그아웃 요청 (refresh 토큰 폐기)
            if (accessToken) {
                const response = await logoutApi();
                if (!isSuccess(response)) {
                    console.warn('서버 로그아웃 실패:', response.message);
                }
            }

            // 2. 카카오 로그인인 경우에만 카카오 SDK 로그아웃 호출
            if (loginType === 'kakao') {
                await kakaoLogout();
                console.log('카카오 로그아웃 완료');
            } else {
                console.log('일반 로그아웃 완료');
            }

            // 3. 로컬 상태 초기화
            setUserInfo(null);
            setIsLoggedIn(false);
            setLoginType(null);
            setAccessToken(null);
            setRefreshToken(null);
            await clearTokens();

            Toast.show({
                type: 'success',
                text1: '로그아웃',
                text2: '로그아웃되었습니다.',
            });

            return true;
        } catch (error: any) {
            console.error('로그아웃 실패:', error);
            Toast.show({
                type: 'error',
                text1: '로그아웃 실패',
                text2: error.message || '로그아웃 중 오류가 발생했습니다.',
            });
            return false;
        } finally {
            setIsLoading(false);
        }
    };

    return {
        isLoggedIn,
        userInfo,
        isLoading,
        loginType,
        handleLogin,
        handleSimpleLogin,
        handleNormalLogin,
        handleLogout,
        setIsLoggedIn,
        setUserInfo,
        setAccessToken,
        setRefreshToken,
        accessToken,
        refreshToken,
        loadMyInfo,
        registerFCMToken,
    };
};
