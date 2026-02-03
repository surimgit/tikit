import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { resetPassword } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { getStyles } from '@/styles/screens/auth/passwordResetScreen.styles';

interface PasswordResetScreenProps {
  onBack: () => void;
}

export function PasswordResetScreen({ onBack }: PasswordResetScreenProps) {
  // 폼 입력값
  const [email, setEmail] = useState(''); // 이메일
  const [name, setName] = useState(''); // 사용자 이름
  const [phoneNumber, setPhoneNumber] = useState(''); // 휴대폰 번호
  const [verifyCode, setVerifyCode] = useState(''); // 인증번호
  const [newPassword, setNewPassword] = useState(''); // 새 비밀번호
  const [confirmPassword, setConfirmPassword] = useState(''); // 비밀번호 확인
  const [isLoading, setIsLoading] = useState(false); // 비밀번호 재설정 처리 중 여부

  const styles = getStyles();

  const handleResetPassword = async () => {
    // 입력 검증
    if (!email || !name || !phoneNumber || !verifyCode || !newPassword) {
      console.log('입력 확인', '모든 필드를 입력해주세요.');
      return;
    }

    if (newPassword !== confirmPassword) {
      console.log('비밀번호 확인', '비밀번호가 일치하지 않습니다.');
      return;
    }

    if (newPassword.length < 8) {
      console.log('비밀번호 확인', '비밀번호는 최소 8자 이상이어야 합니다.');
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
      if (isSuccess(response)) {
        console.log(
          '비밀번호 재설정 완료',
          '비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해주세요.',
          [
            {
              text: '확인',
              onPress: onBack,
            },
          ]
        );
      } else {
        console.log('재설정 실패', response.message || '비밀번호 재설정 실패');
      }
    } catch (error: any) {
      console.error('비밀번호 재설정 실패:', error);
      console.log('재설정 실패', error.message || '비밀번호 재설정 중 오류가 발생했습니다.');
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
            {/* <TouchableOpacity style={styles.sendCodeButton}>
              <Text style={styles.sendCodeButtonText}>인증번호 발송</Text>
            </TouchableOpacity> */}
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
