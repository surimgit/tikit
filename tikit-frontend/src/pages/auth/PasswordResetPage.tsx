import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { resetPassword } from '@/services/auth';
import { getStyles } from '@/styles/passwordResetScreen.styles';

interface PasswordResetPageProps {
  onBack: () => void;
}

export function PasswordResetPage({ onBack }: PasswordResetPageProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const styles = getStyles();

  const handleResetPassword = async () => {
    if (!email || !name || !phoneNumber || !verifyCode || !newPassword) {
      console.warn('모든 필드를 입력해주세요');
      return;
    }

    if (newPassword !== confirmPassword) {
      console.warn('비밀번호가 일치하지 않습니다');
      return;
    }

    if (newPassword.length < 8) {
      console.warn('비밀번호는 최소 8자 이상이어야 합니다');
      return;
    }

    try {
      setIsLoading(true);

      const response = await resetPassword({
        email,
        name,
        phoneNumber,
        newPassword,
        verifyCode,
      });

      console.log('비밀번호 재설정 완료:', response);
      onBack();
    } catch (error: any) {
      console.error('비밀번호 재설정 실패:', error);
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
        <Text style={styles.headerTitle}>비밀번호 재설정</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.description}>
          가입 시 등록한 정보를 입력하고 인증번호를 확인한 후{'\n'}새 비밀번호를 설정해주세요.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>이메일</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="email@example.com"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <Text style={styles.label}>이름</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="홍길동"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
          />

          <Text style={styles.label}>휴대폰 번호</Text>
          <TextInput
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="01012345678"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            keyboardType="phone-pad"
            maxLength={11}
          />

          <View style={styles.verifySection}>
            <View style={styles.verifyInputWrapper}>
              <Text style={styles.label}>인증번호</Text>
              <TextInput
                value={verifyCode}
                onChangeText={setVerifyCode}
                placeholder="123456"
                placeholderTextColor={styles.placeholder.color}
                style={styles.input}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>
          </View>

          <Text style={styles.label}>새 비밀번호</Text>
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="최소 8자 이상"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            secureTextEntry
          />

          <Text style={styles.label}>비밀번호 확인</Text>
          <TextInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="비밀번호 재입력"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleResetPassword}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>
              {isLoading ? '처리 중...' : '비밀번호 재설정'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
