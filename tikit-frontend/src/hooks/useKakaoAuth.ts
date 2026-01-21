import { useState } from 'react';
import { Alert } from 'react-native';
import { login as kakaoLogin, logout as kakaoLogout, me } from '@react-native-kakao/user';
import { login as normalLogin } from '../auth/login';

// 
// const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:8080';
const baseUrl = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

export interface UserInfo {
  id: string;
  nickname?: string;
  email?: string;
}

export const useKakaoAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loginType, setLoginType] = useState<'kakao' | 'normal' | null>(null);

  // 백엔드로 카카오 토큰 전송
  const sendTokenToBackend = async (accessToken: string, refreshToken: string) => {
    try {
      const response = await fetch(`${baseUrl}/api/v1/auth/oauth/kakao/token`, {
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

  // 기본 카카오 로그인 (에뮬레이터 대비: 카카오계정 로그인 사용)
  const handleLogin = async () => {
    try {
      setIsLoading(true);

      // 1. 카카오 로그인
      const token = await kakaoLogin({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });

      console.log('카카오 로그인 성공, 토큰:', token.accessToken);

      // 2. 백엔드로 토큰 전송
      const backendResponse = await sendTokenToBackend(
        token.accessToken,
        token.refreshToken
      );

      console.log('백엔드 응답:', backendResponse);

      // 3. 백엔드 응답에서 사용자 정보 추출
      setUserInfo({
        id: backendResponse.id || backendResponse.userId || '',
        nickname: backendResponse.nickname || backendResponse.name || '사용자',
        email: backendResponse.email,
      });
      setIsLoggedIn(true);
      setLoginType('kakao');

      Alert.alert(
        '로그인 성공',
        `${backendResponse.nickname || backendResponse.name || '사용자'}님, 환영합니다!`,
        [{ text: '확인' }]
      );
      return true;
    } catch (error: any) {
      console.error('카카오 로그인 실패:', error);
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

      // 3. 백엔드 응답에서 사용자 정보 추출
      setUserInfo({
        id: backendResponse.id || backendResponse.userId || '',
        nickname: backendResponse.nickname || backendResponse.name || '사용자',
        email: backendResponse.email,
      });
      setIsLoggedIn(true);
      setLoginType('kakao');

      Alert.alert(
        '로그인 성공',
        `${backendResponse.nickname || backendResponse.name || '사용자'}님, 환영합니다!`,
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

      setUserInfo({
        id: response.id || response.loginId || '',
        nickname: response.name || '사용자',
        email: response.email,
      });
      setIsLoggedIn(true);
      setLoginType('normal');

      Alert.alert(
        '로그인 성공',
        `${response.name || '사용자'}님, 환영합니다!`,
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
  };
};
