import React, { useState } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { resetPassword } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { findIdPwModalStyles as styles } from '@/styles/components/auth/findIdPwModal.styles';
import Toast from 'react-native-toast-message';
interface FindPwModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function FindPwModal({ visible, onClose }: FindPwModalProps) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    // 입력 검증
    if (!email || !name || !phoneNumber || !newPassword) {
      Toast.show({
        type: 'error',
        text1: '입력 확인',
        text2: '모든 필드를 입력해주세요.',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: '비밀번호 확인',
        text2: '비밀번호가 일치하지 않습니다.',
      });
      return;
    }

    if (newPassword.length < 8) {
      Toast.show({
        type: 'error',
        text1: '비밀번호 확인',
        text2: '비밀번호는 최소 8자 이상이어야 합니다.',
      });
      return;
    }

    try {
      setIsLoading(true);

      const response = await resetPassword({
        email: email.trim(),
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        newPassword: newPassword,
        verifyCode: '', // MVP에서는 인증번호 미사용
      });

      if (isSuccess(response)) {
        Toast.show({
          type: 'success',
          text1: '비밀번호 재설정 완료',
          text2: '비밀번호가 성공적으로 변경되었습니다. 새 비밀번호로 로그인해주세요.',
        });
      } else {
        if (response.code === 'ERR_NOT_FOUND') {
            Toast.show({
              type: 'error',
              text1: '재설정 실패',
              text2: '일치하는 사용자 정보가 없습니다.\n이메일, 이름, 전화번호를 확인해주세요.',
            });
        } else {
            Toast.show({
              type: 'error',
              text1: '재설정 실패',
              text2: response.message || '비밀번호 재설정 실패',
            });
        }
      }
    } catch (error: any) {
      console.error('비밀번호 재설정 실패:', error);
      Toast.show({
        type: 'error',
        text1: '재설정 실패',
        text2: error.message || '비밀번호 재설정 중 오류가 발생했습니다.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.modalContainer}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>비밀번호 재설정</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email Input */}
            <Text style={styles.label}>이메일</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="email@example.com"
                placeholderTextColor="#6B7280"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />
            </View>

            {/* Name Input */}
            <Text style={styles.label}>이름</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="person-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="이름을 입력하세요"
                placeholderTextColor="#6B7280"
                value={name}
                onChangeText={setName}
              />
            </View>

            {/* Phone Input */}
            <Text style={styles.label}>전화번호</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="call-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="01012345678"
                placeholderTextColor="#6B7280"
                keyboardType="phone-pad"
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                maxLength={11}
              />
            </View>

            {/* New Password Input */}
            <Text style={styles.label}>새 비밀번호</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="최소 8자 이상"
                placeholderTextColor="#6B7280"
                secureTextEntry
                value={newPassword}
                onChangeText={setNewPassword}
              />
            </View>

            {/* Confirm Password Input */}
            <Text style={styles.label}>비밀번호 확인</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="비밀번호 재입력"
                placeholderTextColor="#6B7280"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
              />
            </View>

             {/* Info Text */}
            <Text style={styles.infoText}>
              가입 시 등록한 정보를 입력하고 새 비밀번호를 설정해주세요.
            </Text>

            {/* Submit Button */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} activeOpacity={0.8} disabled={isLoading}>
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                <Text style={styles.submitButtonText}>
                  {isLoading ? '처리 중...' : '비밀번호 재설정'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
