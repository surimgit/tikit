import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient'; 
import { colors } from '@/styles/theme';
import { styles } from '@/styles/mainLanding.styles';

// App.tsx에서 내려주는 기능(Props)들을 정의합니다.
interface MainLandingProps {
  onStart: () => void;
  onLogin: () => Promise<boolean>;
  onNormalLogin: (e: string, p: string) => Promise<void>; // 로그인 함수
  onSimpleLogin: () => Promise<boolean>;
  onPasswordReset: () => void;
  onFindId: () => void;
  onSignup: () => void;
}

export function MainLanding({ 
  onNormalLogin, 
  onSimpleLogin, 
  onFindId, 
  onSignup 
}: MainLandingProps) {
  
  // 1. 여기서 상태(변수)를 만듭니다.
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLoginPress = () => {
    if (!email || !password) {
      Alert.alert('알림', '아이디와 비밀번호를 입력해주세요.');
      return;
    }
    onNormalLogin(email, password);
  };

  // 2. 화면을 그리는 return은 반드시 이 함수 안에 있어야 합니다!
  return (
    <View style={styles.container}>
      {/* 1. 로고 영역 */}
      <View style={styles.logoContainer}>
        <Image 
          source={require('../assets/logo.png')} 
          style={styles.logoImage}
          resizeMode="contain"
        />
        <Text style={styles.logoText}>TIKIT</Text>
        <Text style={styles.subTitle}>스치면 인연 탭하면 내사람</Text>
      </View>

      {/* 2. 입력창 영역 */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>아이디</Text>
        <TextInput 
          style={styles.input} 
          placeholder="아이디를 입력하세요" 
          placeholderTextColor={colors.placeholder} 
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
        />
      </View>
      
      <View style={styles.inputContainer}>
        <Text style={styles.label}>비밀번호</Text>
        <TextInput 
          style={styles.input} 
          placeholder="비밀번호를 입력하세요" 
          placeholderTextColor={colors.placeholder}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
      </View>

      {/* 3. ⭐ 그라데이션 로그인 버튼 ⭐ */}
      <TouchableOpacity onPress={handleLoginPress} style={styles.loginButton}>
        <LinearGradient
          colors={colors.primaryGradient} // 테마에서 가져온 보라색
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <Text style={styles.loginButtonText}>로그인</Text>
        </LinearGradient>
      </TouchableOpacity>

      {/* 4. 소셜 버튼들 */}
      <View style={styles.socialContainer}>
         <TouchableOpacity style={[styles.socialBtn, styles.kakaoBtn]} onPress={onSimpleLogin}>
           <Text style={styles.socialText}>카카오 로그인</Text>
         </TouchableOpacity>
         {/* 구글 버튼이 필요하면 여기에 추가 */}
      </View>

      {/* 5. 하단 링크 */}
      <View style={styles.footerLinks}>
        <TouchableOpacity onPress={onFindId}>
          <Text style={styles.linkText}>아이디/비밀번호 찾기</Text>
        </TouchableOpacity>
        <Text style={styles.linkText}>|</Text>
        <TouchableOpacity onPress={onSignup}>
          <Text style={styles.linkText}>회원가입</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}