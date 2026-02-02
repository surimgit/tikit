import { useState } from 'react';
import { Alert } from 'react-native';
import { login as kakaoLogin, logout as kakaoLogout } from '@react-native-kakao/user';
import { login as normalLogin } from '@/auth/login';
import { getMyInfo } from '@/auth/me';
import { logout as logoutApi } from '@/auth/logout';
import { registerFCMToken } from '@/auth/fcmToken';
import { FCMTokenRequest } from '@/types/fcm';
import { API_BASE_URL } from '@/config/api';

const registerFCMTokenApi = registerFCMToken;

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
    const profile = await getMyInfo(tokenToUse);
    console.log('내 정보 조회 API 응답:', profile);

    const mapped: UserInfo = {
      // id: profile.userId ?? profile.id,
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
    };

    console.log('매핑된 사용자 정보:', mapped);
    setUserInfo(mapped);
    return mapped;
  };

  const registerFCMToken = async (fcmToken: string, platform: 'ANDROID' | 'IOS', deviceUuid: string) => {
    if (!accessToken) {
      console.warn('액세스 토큰이 없어 FCM 토큰을 등록할 수 없습니다.');
      return;
    }

    try {
      const payload: FCMTokenRequest = { fcmToken, platform, deviceUuid };
      const result = await registerFCMTokenApi(accessToken, payload);
      console.log('FCM 토큰 등록 성공:', result);
      return result;
    } catch (error: any) {
      console.error('FCM 토큰 등록 실패:', error);
    }
  };

  const expireExistingSession = async () => {
    if (!accessToken) return;

    try {
      await logoutApi(accessToken);
    } catch (error) {
      console.warn('기존 토큰 만료 처리 실패:', error);
    }
  };

  // 기본 카카오 로그인 (에뮬레이터 대비: 카카오계정 로그인 사용)
  const handleLogin = async () => {
    try {
      setIsLoading(true);
      await expireExistingSession();
      console.log('🔐 [카카오 로그인] 1단계: handleLogin 시작');

      // 1. 카카오 로그인
      console.log('🔐 [카카오 로그인] 2단계: kakaoLogin SDK 호출 중...');
      console.log('🔐 [카카오 로그인] 2-1단계: kakaoLogin 함수 존재 확인:', typeof kakaoLogin);
      
      console.log('🔐 [카카오 로그인] 2-1.5단계: 호출 옵션: useKakaoAccountLogin=true, prompts=[SelectAccount]');
      
      let token: any;
      try {
        console.log('🔐 [카카오 로그인] 2-2단계 시작: kakaoLogin 함수 호출...');
        
        console.log('🔐 [카카오 로그인] 2-2.1단계: 프로미스 생성...');
        const loginPromise = kakaoLogin({
          useKakaoAccountLogin: true,
          prompts: ['SelectAccount'],
        });
        
        console.log('🔐 [카카오 로그인] loginPromise:', loginPromise);
        console.log('🔐 [카카오 로그인] 응답 대기 중...');
        
        token = await loginPromise;
        console.log('🔐 [카카오 로그인] 2-2.2단계: kakaoLogin 응답 수신 완료');
        console.log('🔐 [카카오 로그인] token:', token);
      } catch (kakaoError: any) {
        console.error('❌ [카카오 로그인] 2-2단계 kakaoLogin 에러 발생');
        console.error('❌ [카카오 로그인] 에러 메시지:', kakaoError.message);
        
        throw new Error(`카카오 SDK 로그인 실패: ${kakaoError.message || '알 수 없는 오류'}`);
      }

      console.log('🔐 [카카오 로그인] 3단계: kakaoLogin 성공', {
        accessToken: token.accessToken ? '있음 (' + token.accessToken.length + '자)' : '없음',
        refreshToken: token.refreshToken ? '있음 (' + token.refreshToken.length + '자)' : '없음',
        idToken: token.idToken ? '있음' : '없음',
      });

      // 2. 백엔드로 토큰 전송
      console.log('🔐 [카카오 로그인] 4단계: 백엔드로 토큰 전송 중...');
      const backendResponse = await sendTokenToBackend(
        token.accessToken,
        token.refreshToken
      );

      console.log('🔐 [카카오 로그인] 5단계: 백엔드 응답 수신');

      // 백엔드 응답이 data 객체로 감싸져 있는 경우 처리
      const responseData = backendResponse.data || backendResponse;

      console.log('🔐 [카카오 로그인] 6단계: 토큰 저장 중...');
      setAccessToken(responseData.accessToken || null);
      setRefreshToken(responseData.refreshToken || null);

      let resolvedUserInfo: UserInfo | null = null;

      if (responseData.accessToken) {
        try {
          console.log('🔐 [카카오 로그인] 7단계: 내 정보 조회 중...');
          resolvedUserInfo = await loadMyInfo(responseData.accessToken);
          console.log('🔐 [카카오 로그인] 8단계: 내 정보 조회 성공');
        } catch (err) {
          console.error('⚠️ [카카오 로그인] 7-8단계 실패:', err);
          Alert.alert('경고', '사용자 정보를 불러올 수 없습니다. 일부 기능이 제한될 수 있습니다.');
        }
      }

      if (!resolvedUserInfo) {
        console.log('⚠️ [카카오 로그인] fallback 데이터 사용');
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
      
      console.log('🔐 [카카오 로그인] 9단계: 상태 업데이트 중...');
      setIsLoggedIn(true);
      setLoginType('kakao');

      console.log('✅ [카카오 로그인] 완료');

      Alert.alert(
        '로그인 성공',
        `${resolvedUserInfo?.nickname || resolvedUserInfo?.name || backendResponse.nickname || backendResponse.name || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
      return true;
    } catch (error: any) {
      console.error('❌ [카카오 로그인] catch 블록 진입 - 오류:', error.message);
      console.error('❌ [카카오 로그인] 오류 스택:', error.stack);
      Alert.alert('로그인 실패', error.message || '로그인 중 오류가 발생했습니다.', [{ text: '확인' }]);
      return false;
    } finally {
      console.log('🔐 [카카오 로그인] finally 블록 - isLoading false로 설정');
      setIsLoading(false);
    }
  };

  // 카카오계정 간편 로그인 (동일 로직)
  const handleSimpleLogin = async () => {
    try {
      setIsLoading(true);

      await expireExistingSession();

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

      await expireExistingSession();

      const response = await normalLogin({ loginId, password });

      console.log('일반 로그인 성공:', response);

      // 백엔드 응답이 data 객체로 감싸져 있는 경우 처리
      const responseData = response.data || response;

      console.log('일반 로그인 accessToken:', responseData.accessToken);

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

      // 1. 서버에 로그아웃 요청 (refresh 토큰 폐기)
      if (accessToken) {
        await logoutApi(accessToken);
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
