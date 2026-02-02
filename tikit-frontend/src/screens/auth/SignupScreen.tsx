import React, { useState } from 'react';
import { 
  View, Text, TextInput, TouchableOpacity, Alert, 
  KeyboardAvoidingView, Platform, ScrollView 
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/styles/theme';
import { styles } from '@/styles/auth/signup.styles';

// ❌ client import 삭제함!

interface SignupScreenProps {
  onBack: () => void;
  onSignupSuccess: () => void;
}

export function SignupScreen({ onBack, onSignupSuccess }: SignupScreenProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');

  const handleSignup = async () => {
    if (!name || !email || !password) {
      Alert.alert('알림', '모든 정보를 입력해주세요.');
      return;
    }
    if (password !== confirmPw) {
      Alert.alert('오류', '비밀번호가 일치하지 않습니다.');
      return;
    }

    try {
      // ✅ client 없이 직접 fetch 사용 (10.0.2.2 주소 사용)
      /* const response = await fetch('http://10.0.2.2:8080/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });

      if (!response.ok) throw new Error('가입 실패');
      */
      
      // (일단 디자인 확인용으로 성공 처리)
      Alert.alert('환영합니다!', '회원가입이 완료되었습니다.');
      onSignupSuccess();
    } catch (error) {
      Alert.alert('실패', '회원가입 중 오류가 발생했습니다.');
    }
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>회원가입</Text>
      </View>

      <ScrollView style={styles.formContainer}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>이름</Text>
          <TextInput
            style={styles.input}
            placeholder="홍길동"
            placeholderTextColor={colors.placeholder}
            value={name}
            onChangeText={setName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>이메일 (아이디)</Text>
          <TextInput
            style={styles.input}
            placeholder="example@ssafy.com"
            placeholderTextColor={colors.placeholder}
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={setEmail}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>비밀번호</Text>
          <TextInput
            style={styles.input}
            placeholder="비밀번호를 입력하세요"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>비밀번호 확인</Text>
          <TextInput
            style={styles.input}
            placeholder="비밀번호를 다시 입력하세요"
            placeholderTextColor={colors.placeholder}
            secureTextEntry
            value={confirmPw}
            onChangeText={setConfirmPw}
          />
        </View>
      </ScrollView>

      <TouchableOpacity onPress={handleSignup} style={styles.submitButton}>
        <LinearGradient
          colors={colors.primaryGradient}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <Text style={styles.submitButtonText}>가입 완료</Text>
        </LinearGradient>
      </TouchableOpacity>

    </KeyboardAvoidingView>
  );
}