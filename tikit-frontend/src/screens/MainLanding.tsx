import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, TextInput, Alert } from 'react-native';
import { getStyles } from '../styles/mainLanding.styles';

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
  theme?: 'dark' | 'light' | 'otaku';
  onThemeChange?: (theme: 'dark' | 'light' | 'otaku') => void;
}

export function MainLanding({ onStart, onLogin, onNormalLogin, onSimpleLogin, onPasswordReset, onFindId, onSignup, theme = 'dark', onThemeChange }: MainLandingProps) {
  const styles = getStyles(theme);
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
        colors={theme === 'dark' ? ['#030712', '#111827'] : theme === 'otaku' ? ['#FFC0CB', '#E6B0FF', '#B0E0FF'] : ['#F9FAFB', '#F3F4F6']}
        style={[styles.gradient, !LinearGradient.displayName && { backgroundColor: theme === 'dark' ? '#111827' : theme === 'otaku' ? '#FFC0CB' : '#F9FAFB' }]}
      >
        {onThemeChange && (
          <View style={styles.themeSelector}>
            <TouchableOpacity
              style={[styles.themeButton, theme === 'dark' && styles.themeButtonActive]}
              onPress={() => onThemeChange('dark')}
            >
              <Text style={styles.themeIcon}>🌙</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeButton, theme === 'light' && styles.themeButtonActive]}
              onPress={() => onThemeChange('light')}
            >
              <Text style={styles.themeIcon}>☀️</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.themeButton, theme === 'otaku' && styles.themeButtonActive]}
              onPress={() => onThemeChange('otaku')}
            >
              <Text style={styles.themeIcon}>💕</Text>
            </TouchableOpacity>
          </View>
        )}

        {showSplash && (
          <Animated.View style={[styles.splash, { opacity: splashOpacity }]}>
            <Text style={styles.splashTitle}>TikiT</Text>
            <Text style={styles.splashSubtitle}>스마트 명함 플랫폼</Text>
          </Animated.View>
        )}

        <Animated.View style={[styles.content, { opacity: contentOpacity, pointerEvents: showSplash ? 'none' : 'auto' }]}>
          <View style={styles.headerBlock}>
            <Text style={styles.emoji}>✨</Text>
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

            <TouchableOpacity style={styles.kakaoButton} onPress={onLogin}>
              <Text style={styles.kakaoIcon}>💬</Text>
              <Text style={styles.kakaoButtonText}>카카오 로그인</Text>
            </TouchableOpacity>

            {onSimpleLogin && (
              <TouchableOpacity style={styles.simpleButton} onPress={onSimpleLogin}>
                <Text style={styles.kakaoIcon}>⚡</Text>
                <Text style={styles.kakaoButtonText}>카카오계정 간편 로그인</Text>
              </TouchableOpacity>
            )}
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
        </Animated.View>
      </LinearGradient>
    </View>
  );
}
