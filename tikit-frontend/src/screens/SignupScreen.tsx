import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { signup } from '../auth/signup';

interface SignupScreenProps {
  onBack: () => void;
  onSignupSuccess: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function SignupScreen({ onBack, onSignupSuccess, theme = 'dark' }: SignupScreenProps) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const styles = getStyles(theme);

  const handleSignup = async () => {
    // 입력 검증
    if (!loginId || !password || !name || !email || !phoneNumber) {
      Alert.alert('입력 확인', '모든 필드를 입력해주세요.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('비밀번호 확인', '비밀번호가 일치하지 않습니다.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('비밀번호 확인', '비밀번호는 최소 8자 이상이어야 합니다.');
      return;
    }

    if (!email.includes('@')) {
      Alert.alert('이메일 확인', '올바른 이메일 형식이 아닙니다.');
      return;
    }

    if (phoneNumber.length < 10 || phoneNumber.length > 11) {
      Alert.alert('휴대폰 번호 확인', '올바른 휴대폰 번호를 입력해주세요.');
      return;
    }

    try {
      setIsLoading(true);

      const response = await signup({
        loginId,
        password,
        name,
        email,
        phoneNumber,
      });

      Alert.alert(
        '회원가입 완료',
        '회원가입이 성공적으로 완료되었습니다. 로그인해주세요.',
        [
          {
            text: '확인',
            onPress: () => {
              onSignupSuccess();
              onBack();
            },
          },
        ]
      );
    } catch (error: any) {
      console.error('회원가입 실패:', error);
      Alert.alert('회원가입 실패', error.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← 돌아가기</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>회원가입</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.description}>
          TikiT에 오신 것을 환영합니다!{'\n'}아래 정보를 입력하여 회원가입을 완료하세요.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>아이디 *</Text>
          <TextInput
            value={loginId}
            onChangeText={setLoginId}
            placeholder="사용할 아이디"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            autoCapitalize="none"
          />

          <Text style={styles.label}>비밀번호 *</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="최소 8자 이상"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            secureTextEntry
          />

          <Text style={styles.label}>비밀번호 확인 *</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="비밀번호 재입력"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            secureTextEntry
          />

          <Text style={styles.label}>이름 *</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="홍길동"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
          />

          <Text style={styles.label}>이메일 *</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>휴대폰 번호 *</Text>
          <TextInput
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="01012345678"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            keyboardType="phone-pad"
            maxLength={11}
          />

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>
              {isLoading ? '가입 중...' : '회원가입'}
            </Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>이미 계정이 있으신가요?</Text>
            <TouchableOpacity onPress={onBack}>
              <Text style={styles.footerLink}> 로그인하기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function getStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#111827';
  const subtitleColor = isDark ? '#9CA3AF' : isOtaku ? '#C084FC' : '#6B7280';
  const bgColor = isDark ? '#111827' : isOtaku ? '#FFF0F5' : '#F9FAFB';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bgColor,
    },
    header: {
      paddingTop: 50,
      paddingHorizontal: 20,
      paddingBottom: 20,
      backgroundColor: isDark ? '#1F2937' : isOtaku ? '#FFE4E1' : '#FFFFFF',
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#374151' : '#E5E7EB',
    },
    backButton: {
      marginBottom: 10,
    },
    backButtonText: {
      fontSize: 16,
      color: isDark ? '#60A5FA' : '#2563EB',
      fontWeight: '600',
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: textColor,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
    },
    description: {
      fontSize: 14,
      color: subtitleColor,
      lineHeight: 20,
      marginBottom: 24,
      textAlign: 'center',
    },
    form: {
      gap: 16,
    },
    label: {
      fontSize: 14,
      color: textColor,
      fontWeight: '600',
      marginBottom: 6,
    },
    input: {
      height: 50,
      borderRadius: 12,
      paddingHorizontal: 16,
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      color: textColor,
      borderWidth: 1,
      borderColor: isDark ? '#374151' : '#E5E7EB',
      fontSize: 15,
    },
    placeholder: {
      color: isDark ? '#6B7280' : '#9CA3AF',
    },
    submitButton: {
      marginTop: 24,
      backgroundColor: '#2563EB',
      height: 54,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.3,
      shadowRadius: 10,
      elevation: 5,
    },
    submitButtonDisabled: {
      backgroundColor: '#9CA3AF',
      shadowOpacity: 0.1,
    },
    submitButtonText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: '700',
    },
    footer: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 16,
    },
    footerText: {
      fontSize: 14,
      color: subtitleColor,
    },
    footerLink: {
      fontSize: 14,
      color: isDark ? '#60A5FA' : '#2563EB',
      fontWeight: '600',
    },
  });
}
