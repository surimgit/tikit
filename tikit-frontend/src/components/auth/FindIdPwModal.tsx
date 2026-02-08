// src/components/FindIdPwModal.tsx

import React, { useState } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Dimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { findId } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { findIdPwModalStyles as styles } from '@/styles/components/auth/findIdPwModal.styles';
import Toast from 'react-native-toast-message';
interface FindIdPwModalProps {
  visible: boolean;
  onClose: () => void;
  onPasswordReset?: () => void;
}

export default function FindIdPwModal({ visible, onClose, onPasswordReset }: FindIdPwModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !phone) {
      Toast.show({
        type: 'error',
        text2: '이름과 전화번호를 입력해주세요.',
      });
      return;
    }

    try {
      setIsLoading(true);
      const response = await findId({ name, phoneNumber: phone });
      if (isSuccess(response)) {
        Toast.show({
          type: 'success',
          text1: '아이디 찾기 성공',
          text2: `등록된 이메일: ${response.data.emailMasked || ''}`,
        });
        onClose();
      } else {
        Toast.show({
          type: 'error',
          text1: '아이디 찾기 실패',
          text2: response.message || '아이디 찾기에 실패했습니다.',
        });
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: '아이디 찾기 실패',
        text2: error?.message || '아이디 찾기 중 오류가 발생했습니다.',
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
            <Text style={styles.headerTitle}>아이디 찾기</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>


          {/* Form */}
          <View style={styles.form}>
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
                placeholder="전화번호를 입력하세요"
                placeholderTextColor="#6B7280"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />
            </View>

             {/* Info Text */}
            <Text style={styles.infoText}>
              가입 시 등록한 이름과 전화번호를 입력하면 인증번호를 보내드립니다.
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
                  {isLoading ? '처리 중...' : '아이디 찾기'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}