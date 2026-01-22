import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { signup } from '../auth/signup';
import { getStyles } from '../styles/signupScreen.styles';

interface SignupScreenProps {
  onBack: () => void;
  onSignupSuccess: (accessToken?: string, refreshToken?: string, userData?: any) => void;
}

export function SignupScreen({ onBack, onSignupSuccess }: SignupScreenProps) {
  // 회원가입 폼 입력값
  const [loginId, setLoginId] = useState(''); // 아이디
  const [password, setPassword] = useState(''); // 비밀번호
  const [confirmPassword, setConfirmPassword] = useState(''); // 비밀번호 확인
  const [name, setName] = useState(''); // 사용자 이름
  const [email, setEmail] = useState(''); // 이메일
  const [phoneNumber, setPhoneNumber] = useState(''); // 휴대폰 번호
  const [isLoading, setIsLoading] = useState(false); // 회원가입 처리 중 여부

  const styles = getStyles();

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
              onSignupSuccess(response.accessToken, response.refreshToken, response);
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
