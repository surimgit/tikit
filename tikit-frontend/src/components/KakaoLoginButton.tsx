import React from 'react';
import { Pressable, Text, Alert } from 'react-native';
import { kakaoLogin } from '../auth/kakaoLogin';

export default function KakaoLoginButton() {
  const handleLogin = async () => {
    const result = await kakaoLogin();
    type LoginSuccess = {
    success: true;
    user: {
        userId: number;
        provider: 'KAKAO';
    };
    };

    type LoginFail = {
    success: false;
    error: string;
    };

    type LoginResult = LoginSuccess | LoginFail;

    if (result.success) {
      Alert.alert('로그인 성공', `userId: ${result.user.userId}`);
    } else {
      Alert.alert('로그인 실패', result.error);
    }
  };

  return (
    <Pressable
      onPress={handleLogin}
      style={{
        backgroundColor: '#FEE500',
        padding: 14,
        borderRadius: 8,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontWeight: 'bold' }}>카카오로 로그인</Text>
    </Pressable>
  );
}
