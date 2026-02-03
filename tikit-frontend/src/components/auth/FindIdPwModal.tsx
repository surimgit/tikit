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
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { findId } from '@/services/auth';
import { isSuccess } from '@/utils/http';
import { findIdPwModalStyles as styles } from '@/styles/components/auth/findIdPwModal.styles';

interface FindIdPwModalProps {
  visible: boolean;
  onClose: () => void;
  onPasswordReset?: () => void;
}

export default function FindIdPwModal({ visible, onClose, onPasswordReset }: FindIdPwModalProps) {
  const [activeTab, setActiveTab] = useState<'id' | 'password'>('id');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async () => {
    if (!name || !phone) {
      Alert.alert('입력 확인', '이름과 전화번호를 입력해주세요.');
      return;
    }

    if (activeTab === 'id') {
      try {
        setIsLoading(true);
        const response = await findId({ name, phoneNumber: phone });
        if (isSuccess(response)) {
          Alert.alert('아이디 찾기 결과', `등록된 이메일: ${response.data?.emailMasked || ''}`);
        } else {
          Alert.alert('아이디 찾기 실패', response.message || '아이디 찾기에 실패했습니다.');
        }
      } catch (error: any) {
        Alert.alert('아이디 찾기 실패', error?.message || '아이디 찾기 중 오류가 발생했습니다.');
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // 비밀번호 재설정은 전용 화면으로 이동
    onClose();
    if (onPasswordReset) {
      onPasswordReset();
    } else {
      Alert.alert('비밀번호 재설정', '비밀번호 재설정 화면으로 이동할 수 없습니다.');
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
            <Text style={styles.headerTitle}>아이디/비밀번호 찾기</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          {/* Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'id' && styles.activeTab]}
              onPress={() => setActiveTab('id')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'id' && styles.activeTabText]}>아이디 찾기</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabButton, activeTab === 'password' && styles.activeTab]}
              onPress={() => setActiveTab('password')}
            >
              <Text style={[styles.tabButtonText, activeTab === 'password' && styles.activeTabText]}>비밀번호 재설정</Text>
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
              {activeTab === 'id' 
                ? '가입 시 등록한 이름과 전화번호를 입력하면 인증번호를 보내드립니다.'
                : '가입 시 등록한 이름과 전화번호를 입력하면 비밀번호를 재설정할 수 있습니다.'
              }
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
                  {isLoading ? '처리 중...' : (activeTab === 'id' ? '아이디 찾기' : '비밀번호 재설정')}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}