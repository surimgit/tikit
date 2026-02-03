import React from 'react';
import { Pressable, Text } from 'react-native';
import { kakaoLogin } from '@/auth/kakaoLogin';

export default function KakaoLoginButton() {
  const handleLogin = async () => {
    const result = await kakaoLogin();

    if (result.success) {
      console.log('[KakaoLoginButton] ✅ 로그인 성공, userId:', result.user.userId);
    } else {
      console.error('[KakaoLoginButton] ⚠️ 로그인 실패:', result.error);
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
