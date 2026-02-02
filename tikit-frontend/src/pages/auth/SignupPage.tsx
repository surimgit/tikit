import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { signUp } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { getStyles } from '@/styles/signupScreen.styles';

interface SignupPageProps {
  onBack: () => void;
  onSignupSuccess: (accessToken?: string, refreshToken?: string, userData?: any) => void;
}

export function SignupPage({ onBack, onSignupSuccess }: SignupPageProps) {
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const styles = getStyles();

  const handleSignup = async () => {
    if (!loginId || !password || !name || !email || !phoneNumber) {
      console.warn('모든 필드를 입력해주세요');
      return;
    }

    if (password !== confirmPassword) {
      console.warn('비밀번호가 일치하지 않습니다');
      return;
    }

    if (password.length < 8) {
      console.warn('비밀번호는 최소 8자 이상이어야 합니다');
      return;
    }

    if (!email.includes('@')) {
      console.warn('올바른 이메일 형식이 아닙니다');
      return;
    }

    if (phoneNumber.length < 10 || phoneNumber.length > 11) {
      console.warn('올바른 휴대폰 번호를 입력해주세요');
      return;
    }

    try {
      setIsLoading(true);

      const response = await signUp({
        loginId,
        password,
        name,
        email,
        phoneNumber,
      });

      if (isSuccess(response)) {
        console.log('회원가입 성공:', response.data);
        // SignUpResponse에는 token이 없음 - 회원가입 후 별도로 로그인 필요
        onSignupSuccess(undefined, undefined, response.data);
        onBack();
      } else {
        console.error('회원가입 실패:', response.message);
      }
    } catch (error: any) {
      console.error('회원가입 중 오류:', error);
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
