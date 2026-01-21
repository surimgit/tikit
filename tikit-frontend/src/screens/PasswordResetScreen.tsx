import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { resetPassword } from '../auth/passwordReset';

interface PasswordResetScreenProps {
  onBack: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function PasswordResetScreen({ onBack, theme = 'dark' }: PasswordResetScreenProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [verifyCode, setVerifyCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const styles = getStyles(theme);

  const handleResetPassword = async () => {
    // 입력 검증
    if (!email || !name || !phoneNumber || !verifyCode || !newPassword) {
      Alert.alert('입력 확인', '모든 필드를 입력해주세요.');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert('비밀번호 확인', '비밀번호가 일치하지 않습니다.');
      return;
    }

    if (newPassword.length < 8) {
      Alert.alert('비밀번호 확인', '비밀번호는 최소 8자 이상이어야 합니다.');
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

      Alert.alert(
        '비밀번호 재설정 완료',
        '비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해주세요.',
        [
          {
            text: '확인',
            onPress: onBack,
          },
        ]
      );
    } catch (error: any) {
      console.error('비밀번호 재설정 실패:', error);
      Alert.alert('재설정 실패', error.message || '비밀번호 재설정 중 오류가 발생했습니다.');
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
    verifySection: {
      gap: 8,
    },
    verifyInputWrapper: {
      gap: 6,
    },
    sendCodeButton: {
      backgroundColor: isDark ? '#374151' : '#E5E7EB',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 10,
      alignSelf: 'flex-start',
    },
    sendCodeButtonText: {
      fontSize: 14,
      color: textColor,
      fontWeight: '600',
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
  });
}
