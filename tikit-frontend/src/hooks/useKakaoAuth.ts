import { useState } from 'react';
import { Alert } from 'react-native';
import { login, logout, me } from '@react-native-kakao/user';

export interface UserInfo {
  id: string;
  nickname?: string;
  email?: string;
}

export const useKakaoAuth = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(false);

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

      const token = await login({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });

      let nickname = '사용자';
      let id: string | undefined;
      let email: string | undefined;

      if (token.idToken) {
        const decoded = decodeIdToken(token.idToken);
        nickname = decoded.nickname || nickname;
        id = decoded.sub;
        email = decoded.email;
      } else {
        const user = await me();
        nickname = user.nickname || user.name || nickname;
        id = user.id?.toString();
        email = user.email;
      }

      setUserInfo({ id: id || '', nickname, email });
      setIsLoggedIn(true);

      Alert.alert('로그인 성공', `${nickname}님, 환영합니다!`, [{ text: '확인' }]);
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

      const token = await login({
        useKakaoAccountLogin: true,
        prompts: ['SelectAccount'],
      });

      let nickname = '사용자';
      let id: string | undefined;
      let email: string | undefined;

      if (token.idToken) {
        const decoded = decodeIdToken(token.idToken);
        nickname = decoded.nickname || nickname;
        id = decoded.sub;
        email = decoded.email;
      } else {
        const user = await me();
        nickname = user.nickname || user.name || nickname;
        id = user.id?.toString();
        email = user.email;
      }

      setUserInfo({ id: id || '', nickname, email });
      setIsLoggedIn(true);

      Alert.alert('로그인 성공', `${nickname}님, 환영합니다!`, [{ text: '확인' }]);
      return true;
    } catch (error: any) {
      console.error('카카오 간편 로그인 실패:', error);
      Alert.alert('로그인 실패', error.message || '로그인 중 오류가 발생했습니다.', [{ text: '확인' }]);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await logout();

      setUserInfo(null);
      setIsLoggedIn(false);

      Alert.alert(
        '로그아웃',
        '로그아웃되었습니다.',
        [{ text: '확인' }]
      );

      return true;
    } catch (error: any) {
      console.error('카카오 로그아웃 실패:', error);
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
    handleLogin,
    handleSimpleLogin,
    handleLogout,
    setIsLoggedIn,
    setUserInfo,
  };
};
