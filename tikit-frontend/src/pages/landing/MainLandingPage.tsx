import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, TextInput, Image, Dimensions } from 'react-native';
import { mainLandingStyles } from '@/styles/mainLanding.styles';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// 스플래시 화면 재생 여부 전역 변수(앱 전체에서 한 번만 재생)
let didPlayIntro = false;
// LinearGradient fallback
let LinearGradient: any = View;
try {
  const gradientModule = require('expo-linear-gradient');
  LinearGradient = gradientModule.LinearGradient;
} catch (e) {
  // expo-linear-gradient not available, use View instead
}

interface MainLandingPageProps {
  onKakaoLogin: () => void;
  onNormalLogin: (email: string, password: string) => void;
  onPasswordReset: () => void;
  onFindId?: () => void;
  onSignup: () => void;
}

export function MainLandingPage({ onKakaoLogin, onNormalLogin, onPasswordReset, onFindId, onSignup }: MainLandingPageProps) {
  const styles = mainLandingStyles;
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showSplash, setShowSplash] = useState<boolean>(!didPlayIntro);
  const splashOpacity = useRef(new Animated.Value(didPlayIntro ? 0 : 1)).current;
  const contentOpacity = useRef(new Animated.Value(didPlayIntro ? 1 : 0)).current;

  useEffect(() => {
    // 인트로 애니메이션 앱 접속시의 1회만 동작하게 함
    if (didPlayIntro) return;
    didPlayIntro = true;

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
      console.warn('아이디와 비밀번호를 모두 입력해주세요');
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
          contentContainerStyle={{ paddingVertical: 24, alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          pointerEvents={showSplash ? 'none' : 'auto'}
        >
          <View style={styles.headerBlock}>
            <Image 
              source={require('@/assets/logo.png')} 
              style={{ 
                width: SCREEN_WIDTH * 0.6,
                height: SCREEN_WIDTH * 0.6,
                transform: [{ translateY: SCREEN_HEIGHT * 0.1 }]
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

            <TouchableOpacity style={[styles.kakaoButton, { paddingVertical: 4, paddingHorizontal: 0 }]} onPress={onKakaoLogin}>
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
