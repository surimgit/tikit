import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';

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
  onSimpleLogin?: () => void;
  theme?: 'dark' | 'light' | 'otaku';
  onThemeChange?: (theme: 'dark' | 'light' | 'otaku') => void;
}

export function MainLanding({ onStart, onLogin, onSimpleLogin, theme = 'dark', onThemeChange }: MainLandingProps) {
  const styles = getStyles(theme);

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

        <View style={styles.content}>
          <Text style={styles.emoji}>✨</Text>
          <Text style={styles.title}>Smart Connect</Text>
          <Text style={styles.subtitle}>명함 교환의 새로운 패러다임</Text>

          <View style={styles.features}>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>⚡</Text>
              <Text style={styles.featureText}>빠른 교환</Text>
            </View>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>🎯</Text>
              <Text style={styles.featureText}>스마트 관리</Text>
            </View>
            <View style={styles.feature}>
              <Text style={styles.featureIcon}>💼</Text>
              <Text style={styles.featureText}>카테고리별 분류</Text>
            </View>
          </View>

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

          <Text style={styles.hint}>
            카카오 계정으로 간편하게 로그인하세요
          </Text>
        </View>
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
      paddingHorizontal: 32,
    },
    emoji: { fontSize: 80, marginBottom: 24 },
    title: {
      fontSize: 42,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 12,
      textAlign: 'center',
    },
    subtitle: {
      fontSize: 18,
      color: subtitleColor,
      marginBottom: 48,
      textAlign: 'center',
    },
    features: {
      flexDirection: 'row',
      gap: 24,
      marginBottom: 48,
    },
    feature: {
      alignItems: 'center',
      gap: 8,
    },
    featureIcon: { fontSize: 32 },
    featureText: {
      fontSize: 12,
      color: subtitleColor,
      fontWeight: '500',
    },
    kakaoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#FEE500',
      paddingHorizontal: 40,
      paddingVertical: 18,
      borderRadius: 16,
      gap: 12,
      marginBottom: 32,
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
      paddingHorizontal: 32,
      paddingVertical: 14,
      borderRadius: 14,
      gap: 10,
      marginBottom: 32,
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
      fontSize: 18,
      fontWeight: '700',
      color: '#000000',
    },
    hint: {
      fontSize: 14,
      color: subtitleColor,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
}
