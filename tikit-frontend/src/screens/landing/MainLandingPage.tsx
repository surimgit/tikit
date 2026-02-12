import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, Image, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { mainLandingStyles } from '@/styles/screens/other/mainLanding.styles';
import Toast from 'react-native-toast-message';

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
  onNormalLogin: (email: string, password: string) => Promise<void | boolean> | void | boolean;
  onPasswordReset: () => void;
  onFindId?: () => void;
  onSignup: () => void;
}

export function MainLandingPage({ onKakaoLogin, onNormalLogin, onPasswordReset, onFindId, onSignup }: MainLandingPageProps) {
  const styles = mainLandingStyles;
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [emailFocused, setEmailFocused] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);

  const handlePrimaryLogin = async () => {
    if (!email || !password) {
      Toast.show({
        type: 'error',
        text1: '로그인이 필요해요',
        text2: '아이디와 비밀번호를 모두 입력해주세요.',
      }); 
      return;
    }
    try {
      await onNormalLogin(email.trim(), password);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: '로그인 실패',
        text2: '로그인 처리 중 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
      });
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#030712', '#111827']}
        style={[styles.gradient, !LinearGradient.displayName && { backgroundColor: '#111827' }]}
      >
        <SafeAreaView style={{ flex: 1, width: '100%', paddingHorizontal: 24, justifyContent: 'center', paddingBottom: 40 }}>
          {/* 로고 + TIKIT 가로 배치 (정중앙) */}
          <View style={styles.header}>
            <View style={styles.logoRow}>
              <Image
                source={require('@/assets/logo.png')}
                style={styles.logoImage}
                resizeMode="contain"
              />
              <Text style={styles.logoText}>TIKIT</Text>
            </View>
          </View>

          {/* 슬로건 */}
          <Text style={styles.welcomeText}>스치면 인연 탭하면 내 사람</Text>

          {/* 입력 폼 */}
          <View style={styles.form}>
            <Text style={styles.label}>아이디</Text>
            <View style={[styles.inputWrapper, emailFocused && styles.inputWrapperFocused]}>
              <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="아이디를 입력하세요"
                placeholderTextColor={styles.placeholder.color}
                style={styles.input}
                autoCapitalize="none"
                onFocus={() => setEmailFocused(true)}
                onBlur={() => setEmailFocused(false)}
              />
            </View>

            <View style={{ marginTop: 12 }}>
              <Text style={styles.label}>비밀번호</Text>
              <View style={[styles.inputWrapper, passwordFocused && styles.inputWrapperFocused]}>
                <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="비밀번호를 입력하세요"
                  placeholderTextColor={styles.placeholder.color}
                  style={styles.input}
                  secureTextEntry
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
              </View>
            </View>

            {/* 로그인 버튼 */}
            <View style={styles.loginButton}>
              <LinearGradient
                colors={['#8B5CF6', '#6B4EFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ paddingVertical: 15, alignItems: 'center', borderRadius: 12 }}
              >
                <TouchableOpacity onPress={handlePrimaryLogin} style={{ width: '100%', alignItems: 'center' }}>
                  <Text style={styles.loginButtonText}>로그인</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>

          {/* 구분선 */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>또는</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* SNS 로그인 + 하단 링크 묶음 */}
          <View style={{ alignItems: 'center' }}>
            <Text style={styles.snsText}>SNS계정으로 간편로그인하세요</Text>
            <View style={styles.socialContainer}>
              <TouchableOpacity style={[styles.socialButton, styles.kakaoButton]} onPress={onKakaoLogin}>
                <Ionicons name="chatbubble-sharp" size={24} color="#3C1E1E" />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.socialButton, styles.googleButton]}>
                <Text style={{ fontSize: 24, fontWeight: 'bold', color: '#4285F4' }}>G</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.footer}>
              <TouchableOpacity onPress={onFindId}>
                <Text style={styles.footerLink}>아이디 찾기</Text>
              </TouchableOpacity>
              <Text style={styles.footerDivider}>|</Text>
              <TouchableOpacity onPress={onPasswordReset}>
                <Text style={styles.footerLink}>비밀번호 재설정</Text>
              </TouchableOpacity>
              <Text style={styles.footerDivider}>|</Text>
              <TouchableOpacity onPress={onSignup}>
                <Text style={styles.footerLink}>회원가입</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}
