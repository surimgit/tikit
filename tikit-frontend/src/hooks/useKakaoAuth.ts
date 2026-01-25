import { useState } from 'react';
import { Alert } from 'react-native';
import { login as kakaoLogin, logout as kakaoLogout } from '@react-native-kakao/user';
import { login as normalLogin } from '@/auth/login';
import { fetchMyInfo as fetchMyInfoApi } from '@/auth/me';
import { FCMTokenPayload, registerFCMToken } from '@/auth/fcmToken';
import { API_BASE_URL } from '@/config/api';

const registerFCMTokenApi = registerFCMToken;

export interface UserInfo {
  id?: string;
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
}

export const useKakaoAuth = () => {
  // 인증 상태
  const [isLoggedIn, setIsLoggedIn] = useState(false); // 로그인 여부
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null); // 사용자 정보
  const [isLoading, setIsLoading] = useState(false); // 로그인/로그아웃 처리 중 여부
  const [loginType, setLoginType] = useState<'kakao' | 'normal' | null>(null); // 로그인 방식 (카카오/일반)
  const [accessToken, setAccessToken] = useState<string | null>(null); // JWT 액세스 토큰
  const [refreshToken, setRefreshToken] = useState<string | null>(null); // JWT 리프레시 토큰

  // 백엔드로 카카오 토큰 전송
  const sendTokenToBackend = async (accessToken: string, refreshToken: string) => {
    try {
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

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(`백엔드 오류 (${response.status}): ${errorData}`);
      }

      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error('백엔드 통신 실패:', error);
      throw error;
    }
  };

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
    const profile = await fetchMyInfoApi(tokenToUse);
    console.log('내 정보 조회 API 응답:', profile);

    const mapped: UserInfo = {
      id: String(profile.userId ?? profile.id ?? ''),
      userId: profile.userId ?? profile.id,
      loginId: profile.loginId,
      nickname: profile.name || profile.loginId,
      name: profile.name,
      email: profile.email,
      phoneNumber: profile.phoneNumber,
      provider: profile.provider,
      deviceUuid: profile.deviceUuid,
      isAdmin: profile.isAdmin,
      occurredAt: profile.occurredAt,
    };

    console.log('매핑된 사용자 정보:', mapped);
    setUserInfo(mapped);
    return mapped;
  };

  const registerFCMToken = async (fcmToken: string, platform: 'ANDROID' | 'IOS', deviceId: string) => {
    if (!accessToken) {
      console.warn('액세스 토큰이 없어 FCM 토큰을 등록할 수 없습니다.');
      return;
    }

    try {
      const payload: FCMTokenPayload = { fcmToken, platform, deviceId };
      const result = await registerFCMTokenApi(accessToken, payload);
      console.log('FCM 토큰 등록 성공:', result);
      return result;
    } catch (error: any) {
      console.error('FCM 토큰 등록 실패:', error);
    }
  };

  // 기본 카카오 로그인 (에뮬레이터 대비: 카카오계정 로그인 사용)
  const handleLogin = async () => {
    try {
      console.log('[카카오로그인] 시작');
      setIsLoading(true);

      console.log('[카카오로그인] kakaoLogin 함수 호출 전');
      
      // 타임아웃 설정
      const loginPromise = kakaoLogin({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });
      
      console.log('[카카오로그인] loginPromise 생성됨:', loginPromise);
      
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('카카오 로그인 타임아웃 (30초)')), 30000)
      );
      
      const token = await Promise.race([loginPromise, timeoutPromise]) as any;

      console.log('[카카오로그인] 성공, token 객체:', typeof token, Object.keys(token || {}));
      console.log('[카카오로그인] accessToken:', token?.accessToken ? '있음' : '없음');
      console.log('[카카오로그인] refreshToken:', token?.refreshToken ? '있음' : '없음');

      // 2. 백엔드로 토큰 전송
      console.log('[카카오로그인] 백엔드 전송 시작');
      const backendResponse = await sendTokenToBackend(
        token.accessToken,
        token.refreshToken
      );

      console.log('[카카오로그인] 백엔드 응답:', backendResponse);

      // 백엔드 응답이 data 객체로 감싸져 있는 경우 처리
      const responseData = backendResponse.data || backendResponse;

      setAccessToken(responseData.accessToken || null);
      setRefreshToken(responseData.refreshToken || null);

      let resolvedUserInfo: UserInfo | null = null;

      if (responseData.accessToken) {
        try {
          console.log('[카카오로그인] 사용자 정보 조회 시작');
          resolvedUserInfo = await loadMyInfo(responseData.accessToken);
          console.log('[카카오로그인] 사용자 정보 조회 성공:', resolvedUserInfo);
        } catch (err) {
          console.error('[카카오로그인] 내 정보 조회 실패:', err);
          Alert.alert('경고', '사용자 정보를 불러올 수 없습니다. 일부 기능이 제한될 수 있습니다.');
        }
      }

      if (!resolvedUserInfo) {
        console.log('[카카오로그인] loadMyInfo 실패, fallback 데이터 사용:', responseData);
        const userData = responseData.user || responseData;
        resolvedUserInfo = {
          id: userData.userId?.toString() || responseData.id || responseData.userId || '',
          userId: userData.userId || responseData.userId,
          loginId: responseData.loginId,
          nickname: userData.name || responseData.nickname || responseData.name || '사용자',
          name: userData.name || responseData.name,
          email: userData.email || responseData.email,
          provider: userData.provider || responseData.provider,
        };
        setUserInfo(resolvedUserInfo);
      }
      setIsLoggedIn(true);
      setLoginType('kakao');

      Alert.alert(
        '로그인 성공',
        `${resolvedUserInfo?.nickname || resolvedUserInfo?.name || backendResponse.nickname || backendResponse.name || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
      return true;
    } catch (error: any) {
      console.error('[카카오로그인] 실패:', error);
      console.error('[카카오로그인] 에러 스택:', error.stack);
      console.error('[카카오로그인] 에러 메시지:', error.message);
      Alert.alert('로그인 실패', error.message || '로그인 중 오류가 발생했습니다.', [{ text: '확인' }]);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 카카오계정 간편 로그인 (동일 로직)
  const handleSimpleLogin = async () => {
    try {
      setIsLoading(true);

      // 1. 카카오 로그인
      const token = await kakaoLogin({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });

      console.log('카카오 간편 로그인 성공, 토큰:', token.accessToken);

      // 2. 백엔드로 토큰 전송
      const backendResponse = await sendTokenToBackend(
        token.accessToken,
        token.refreshToken
      );

      console.log('백엔드 응답:', backendResponse);

      // 백엔드 응답이 data 객체로 감싸져 있는 경우 처리
      const responseData = backendResponse.data || backendResponse;

      setAccessToken(responseData.accessToken || null);
      setRefreshToken(responseData.refreshToken || null);

      let resolvedUserInfo: UserInfo | null = null;

      if (responseData.accessToken) {
        try {
          resolvedUserInfo = await loadMyInfo(responseData.accessToken);
        } catch (err) {
          console.error('내 정보 조회 실패 (handleSimpleLogin):', err);
          Alert.alert('경고', '사용자 정보를 불러올 수 없습니다. 일부 기능이 제한될 수 있습니다.');
        }
      }

      if (!resolvedUserInfo) {
        console.log('loadMyInfo 실패, fallback 데이터 사용:', responseData);
        const userData = responseData.user || responseData;
        resolvedUserInfo = {
          id: userData.userId?.toString() || responseData.id || responseData.userId || '',
          userId: userData.userId || responseData.userId,
          loginId: responseData.loginId,
          nickname: userData.name || responseData.nickname || responseData.name || '사용자',
          name: userData.name || responseData.name,
          email: userData.email || responseData.email,
          provider: userData.provider || responseData.provider,
        };
        setUserInfo(resolvedUserInfo);
      }
      setIsLoggedIn(true);
      setLoginType('kakao');

      Alert.alert(
        '로그인 성공',
        `${resolvedUserInfo?.nickname || resolvedUserInfo?.name || backendResponse.nickname || backendResponse.name || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
      return true;
    } catch (error: any) {
      console.error('카카오 간편 로그인 실패:', error);
      Alert.alert('로그인 실패', error.message || '로그인 중 오류가 발생했습니다.', [{ text: '확인' }]);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 일반 로그인
  const handleNormalLogin = async (loginId: string, password: string) => {
    try {
      setIsLoading(true);

      const response = await normalLogin({ loginId, password });

      console.log('일반 로그인 성공:', response);

      // 백엔드 응답이 data 객체로 감싸져 있는 경우 처리
      const responseData = response.data || response;

      setAccessToken(responseData.accessToken || null);
      setRefreshToken(responseData.refreshToken || null);

      let resolvedUserInfo: UserInfo | null = null;

      if (responseData.accessToken) {
        try {
          resolvedUserInfo = await loadMyInfo(responseData.accessToken);
        } catch (err) {
          console.error('내 정보 조회 실패 (handleNormalLogin):', err);
          Alert.alert('경고', '사용자 정보를 불러올 수 없습니다. 일부 기능이 제한될 수 있습니다.');
        }
      }

      if (!resolvedUserInfo) {
        console.log('loadMyInfo 실패, fallback 데이터 사용:', responseData);
        const userData = responseData.user || responseData;
        resolvedUserInfo = {
          id: userData.userId?.toString() || responseData.id || responseData.loginId || '',
          userId: userData.userId || responseData.userId,
          loginId: responseData.loginId,
          nickname: userData.name || responseData.name || '사용자',
          name: userData.name || responseData.name,
          email: userData.email || responseData.email,
          provider: userData.provider || responseData.provider,
        };
        setUserInfo(resolvedUserInfo);
      }
      setIsLoggedIn(true);
      setLoginType('normal');

      Alert.alert(
        '로그인 성공',
        `${resolvedUserInfo?.nickname || resolvedUserInfo?.name || response.name || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
      return true;
    } catch (error: any) {
      console.error('일반 로그인 실패:', error);
      Alert.alert('로그인 실패', error.message || '로그인 중 오류가 발생했습니다.', [{ text: '확인' }]);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 통합 로그아웃
  const handleLogout = async () => {
    try {
      setIsLoading(true);

      // 카카오 로그인인 경우에만 카카오 SDK 로그아웃 호출
      if (loginType === 'kakao') {
        await kakaoLogout();
        console.log('카카오 로그아웃 완료');
      } else {
        console.log('일반 로그아웃 완료');
      }

      setUserInfo(null);
      setIsLoggedIn(false);
      setLoginType(null);
      setAccessToken(null);
      setRefreshToken(null);

      Alert.alert(
        '로그아웃',
        '로그아웃되었습니다.',
        [{ text: '확인' }]
      );

      return true;
    } catch (error: any) {
      console.error('로그아웃 실패:', error);
      Alert.alert(
        '로그아웃 실패',
        error.message || '로그아웃 중 오류가 발생했습니다.',
        [{ text: '확인' }]
      );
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
