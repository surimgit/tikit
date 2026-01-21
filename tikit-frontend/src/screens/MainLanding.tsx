import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, TextInput, Alert } from 'react-native';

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
  onSignup: () => void;
  theme?: 'dark' | 'light' | 'otaku';
  onThemeChange?: (theme: 'dark' | 'light' | 'otaku') => void;
}

export function MainLanding({ onStart, onLogin, onNormalLogin, onSimpleLogin, onPasswordReset, onSignup, theme = 'dark', onThemeChange }: MainLandingProps) {
  const styles = getStyles(theme);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showSplash, setShowSplash] = useState(true);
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
            <TouchableOpacity onPress={() => Alert.alert('아이디 찾기', '준비 중입니다.')}>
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

function getStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#111827';
  const subtitleColor = isDark ? '#9CA3AF' : isOtaku ? '#C084FC' : '#6B7280';

  return StyleSheet.create({
    container: { flex: 1 },
    gradient: { flex: 1 },
    themeSelector: {
      position: 'absolute',
      top: 60,
      right: 20,
      flexDirection: 'row',
      gap: 8,
      zIndex: 10,
    },
    themeButton: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: isDark ? '#1F2937' : 'rgba(255,255,255,0.8)',
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: 'transparent',
    },
    themeButtonActive: {
      borderColor: '#3B82F6',
    },
    themeIcon: { fontSize: 20 },
    content: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 28,
    },
    headerBlock: {
      alignItems: 'center',
      marginBottom: 36,
      gap: 6,
    },
    emoji: { fontSize: 72 },
    title: {
      fontSize: 44,
      fontWeight: 'bold',
      color: textColor,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 18,
      color: subtitleColor,
      textAlign: 'center',
    },
    lead: {
      fontSize: 14,
      color: subtitleColor,
      textAlign: 'center',
      marginTop: 8,
    },
    form: {
      width: '100%',
      maxWidth: 360,
      backgroundColor: isDark ? 'rgba(31,41,55,0.7)' : 'rgba(255,255,255,0.9)',
      borderRadius: 20,
      padding: 18,
      gap: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.18,
      shadowRadius: 12,
      elevation: 6,
    },
    label: {
      fontSize: 13,
      color: subtitleColor,
      fontWeight: '600',
    },
    input: {
      height: 48,
      borderRadius: 12,
      paddingHorizontal: 14,
      backgroundColor: isDark ? '#0F172A' : '#F5F5F5',
      color: textColor,
      borderWidth: 1,
      borderColor: isDark ? '#1F2937' : '#E5E7EB',
      fontSize: 15,
    },
    placeholder: {
      color: isDark ? '#6B7280' : '#9CA3AF',
    },
    primaryButton: {
      marginTop: 18,
      backgroundColor: '#2563EB',
      height: 50,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    primaryButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    kakaoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FEE500',
      paddingHorizontal: 24,
      paddingVertical: 16,
      borderRadius: 14,
      gap: 12,
      marginTop: 14,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.15,
      shadowRadius: 8,
      elevation: 5,
    },
    simpleButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FFE97F',
      paddingHorizontal: 24,
      paddingVertical: 14,
      borderRadius: 12,
      gap: 10,
      marginTop: 12,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.12,
      shadowRadius: 6,
      elevation: 4,
    },
    kakaoIcon: {
      fontSize: 24,
    },
    kakaoButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#000000',
    },
    footerLinks: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 16,
    },
    linkText: {
      color: isDark ? '#C7D2FE' : '#1D4ED8',
      fontSize: 13,
      fontWeight: '600',
    },
    linkDivider: {
      width: 1,
      height: 12,
      backgroundColor: isDark ? '#374151' : '#D1D5DB',
    },
    splash: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 20,
      backgroundColor: theme === 'dark' ? '#030712' : theme === 'otaku' ? '#FFC0CB' : '#F9FAFB',
    },
    splashTitle: {
      fontSize: 56,
      fontWeight: '800',
      color: textColor,
      letterSpacing: 1,
    },
    splashSubtitle: {
      marginTop: 10,
      fontSize: 18,
      color: subtitleColor,
      letterSpacing: 0.4,
    },
  });
}
