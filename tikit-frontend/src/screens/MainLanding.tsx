import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, TextInput, Alert, Image, Dimensions } from 'react-native';
import { getStyles } from '@/styles/mainLanding.styles';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// LinearGradient fallback
let LinearGradient: any = View;
try {
  const gradientModule = require('expo-linear-gradient');
  LinearGradient = gradientModule.LinearGradient;
} catch (e) {
  // expo-linear-gradient not available, use View instead
}

interface MainLandingProps {
  onStart: () => void;
  onLogin: () => void;
  onNormalLogin: (email: string, password: string) => void;
  onSimpleLogin?: () => void;
  onPasswordReset: () => void;
  onFindId?: () => void;
  onSignup: () => void;
}

export function MainLanding({ onStart, onLogin, onNormalLogin, onSimpleLogin, onPasswordReset, onFindId, onSignup }: MainLandingProps) {
  const styles = getStyles();
  // 로그인 폼
  const [email, setEmail] = useState(''); // 이메일/아이디 입력
  const [password, setPassword] = useState(''); // 비밀번호 입력
  // 스플래시 화면 애니메이션
  const [showSplash, setShowSplash] = useState(true); // 스플래시 화면 표시 여부
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const contentOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(900),
      Animated.parallel([
        Animated.timing(splashOpacity, { toValue: 0, duration: 450, useNativeDriver: true }),
        Animated.timing(contentOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
      ]),
    ]).start(() => setShowSplash(false));
  }, [contentOpacity, splashOpacity]);

  const handlePrimaryLogin = () => {
    if (!email || !password) {
      Alert.alert('로그인 정보 확인', '아이디와 비밀번호를 모두 입력해주세요.');
      return;
    }
    onNormalLogin(email, password);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#030712', '#111827']}
        style={[styles.gradient, !LinearGradient.displayName && { backgroundColor: '#111827' }]}
      >

        {showSplash && (
          <Animated.View style={[styles.splash, { opacity: splashOpacity }]}>
            <Text style={styles.splashTitle}>TikiT</Text>
            <Text style={styles.splashSubtitle}>스마트 명함 플랫폼</Text>
          </Animated.View>
        )}

        <Animated.ScrollView
          style={[styles.content, { opacity: contentOpacity }]}
          contentContainerStyle={{ paddingVertical: 24, alignItems: 'center', flexGrow: 1, justifyContent: 'center' }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          pointerEvents={showSplash ? 'none' : 'auto'}
        >
          <View style={styles.headerBlock}>
            <Image 
              source={require('@/assets/logo.png')} 
              style={{ 
                width: SCREEN_WIDTH * 0.6,  // 화면 너비의 60%
                height: SCREEN_WIDTH * 0.6,  // 정사각형 유지
                transform: [{ translateY: SCREEN_HEIGHT * 0.1 }]  // 화면 높이의 10%
              }}
              resizeMode="contain"
            />
            <Text style={styles.title}>TikiT</Text>
            <Text style={styles.subtitle}>스마트 명함 플랫폼</Text>
            <Text style={styles.lead}>당신의 네트워킹을 더 빠르게, 더 안전하게.</Text>
          </View>

          <View style={styles.form}>
            <Text style={styles.label}>아이디</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="email@example.com"
              placeholderTextColor={styles.placeholder.color}
              style={styles.input}
              autoCapitalize="none"
            />
            <Text style={[styles.label, { marginTop: 12 }]}>비밀번호</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              placeholderTextColor={styles.placeholder.color}
              style={styles.input}
              secureTextEntry
            />

            <TouchableOpacity style={styles.primaryButton} onPress={handlePrimaryLogin}>
              <Text style={styles.primaryButtonText}>로그인</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.kakaoButton, { paddingVertical: 4, paddingHorizontal: 0 }]} onPress={onLogin}>
              <Image 
                source={require('@/assets/kakao_logo/kakao_login_large_wide.png')} 
                style={{ width: '100%', height: 40 }}
                resizeMode="contain"
              />
            </TouchableOpacity>
          </View>

          <View style={styles.footerLinks}>
            <TouchableOpacity onPress={onFindId}>
              <Text style={styles.linkText}>아이디 찾기</Text>
            </TouchableOpacity>
            <View style={styles.linkDivider} />
            <TouchableOpacity onPress={onPasswordReset}>
              <Text style={styles.linkText}>비밀번호 재설정</Text>
            </TouchableOpacity>
            <View style={styles.linkDivider} />
            <TouchableOpacity onPress={onSignup}>
              <Text style={styles.linkText}>회원가입</Text>
            </TouchableOpacity>
          </View>
        </Animated.ScrollView>
      </LinearGradient>
    </View>
  );
}
