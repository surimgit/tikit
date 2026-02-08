import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { signUp } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { signupModalStyles as styles } from '@/styles/screens/auth/signupModal.styles';
import Toast from 'react-native-toast-message';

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

  const handleSignup = async () => {
    if (!loginId || !password || !name || !email || !phoneNumber) {
      Toast.show({
        type: 'error',
        text1: '모든 필드를 입력해주세요',
      });
      return;
    }

    if (password !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: '비밀번호가 일치하지 않습니다',
      });
      return;
    }

    if (password.length < 8) {
      Toast.show({
        type: 'error',
        text1: '비밀번호는 최소 8자 이상이어야 합니다',
      });
      return;
    }

    if (!email.includes('@')) {
      Toast.show({
        type: 'error',
        text1: '올바른 이메일 형식이 아닙니다',
      });
      return;
    }

    if (phoneNumber.length < 10 || phoneNumber.length > 11) {
      Toast.show({
        type: 'error',
        text1: '올바른 휴대폰 번호를 입력해주세요',
      });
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
        Toast.show({
          type: 'error',
          text1: '회원가입에 실패했습니다',
        });
      }
    } catch (error: any) {
      console.error('회원가입 중 오류:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.overlay}
    >
      <View style={styles.modalContainer}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>회원가입</Text>
          <TouchableOpacity onPress={onBack}>
            <Ionicons name="close" size={24} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.label}>아이디</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={loginId}
              onChangeText={setLoginId}
              placeholder="아이디를 입력하세요"
              placeholderTextColor="#6B7280"
              style={styles.input}
              autoCapitalize="none"
            />
          </View>

          <Text style={styles.label}>비밀번호</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={password}
              onChangeText={setPassword}
              placeholder="비밀번호를 입력하세요"
              placeholderTextColor="#6B7280"
              style={styles.input}
              secureTextEntry
            />
          </View>

          <Text style={styles.label}>비밀번호 확인</Text>
          <View style={[styles.inputWrapper, password !== confirmPassword && confirmPassword.length > 0 && { borderColor: '#EF4444' }]}>
            <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="비밀번호를 다시 입력하세요"
              placeholderTextColor="#6B7280"
              style={styles.input}
              secureTextEntry
            />
          </View>

          <Text style={styles.label}>이름</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="person-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="이름을 입력하세요"
              placeholderTextColor="#6B7280"
              style={styles.input}
            />
          </View>

          <Text style={styles.label}>이메일</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="email@example.com"
              placeholderTextColor="#6B7280"
              style={styles.input}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <Text style={styles.label}>휴대폰 번호</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="call-outline" size={20} color="#6B7280" style={styles.inputIcon} />
            <TextInput
              value={phoneNumber}
              onChangeText={setPhoneNumber}
              placeholder="전화번호를 입력하세요"
              placeholderTextColor="#6B7280"
              style={styles.input}
              keyboardType="phone-pad"
              maxLength={11}
            />
          </View>

          <TouchableOpacity style={styles.submitButton} onPress={handleSignup} activeOpacity={0.8} disabled={isLoading}>
            <LinearGradient
              colors={['#8B5CF6', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradient}
            >
              <Text style={styles.submitButtonText}>
                {isLoading ? '가입 중...' : '가입하기'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}
