// src/components/SignupModal.tsx

import React, { useState } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface SignupModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export default function SignupModal({ visible, onClose }: SignupModalProps) {
  // 입력값 상태 관리
  const [name, setName] = useState('');
  const [id, setId] = useState('');
  const [pw, setPw] = useState('');
  const [pwConfirm, setPwConfirm] = useState('');
  const [phone, setPhone] = useState('');

  const handleSignup = () => {
    // 여기에 회원가입 fetch 로직 추가
    console.log('회원가입 요청:', { id, name, phone });
  };

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide" // 아래에서 위로 올라오는 애니메이션
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.overlay}
      >
        <View style={styles.modalContainer}>
          
          {/* 헤더 */}
          <View style={styles.header}>
            <Text style={styles.headerTitle}>회원가입</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#9CA3AF" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* 이름 */}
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

            {/* 아이디 */}
            <Text style={styles.label}>아이디</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="mail-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="아이디를 입력하세요"
                placeholderTextColor="#6B7280"
                value={id}
                onChangeText={setId}
                autoCapitalize="none"
              />
            </View>

            {/* 비밀번호 */}
            <Text style={styles.label}>비밀번호</Text>
            <View style={styles.inputWrapper}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="비밀번호를 입력하세요"
                placeholderTextColor="#6B7280"
                secureTextEntry
                value={pw}
                onChangeText={setPw}
              />
            </View>

            {/* 비밀번호 확인 */}
            <Text style={styles.label}>비밀번호 확인</Text>
            <View style={[styles.inputWrapper, pw !== pwConfirm && pwConfirm.length > 0 && { borderColor: '#EF4444' }]}>
              <Ionicons name="lock-closed-outline" size={20} color="#6B7280" style={styles.inputIcon} />
              <TextInput 
                style={styles.input}
                placeholder="비밀번호를 다시 입력하세요"
                placeholderTextColor="#6B7280"
                secureTextEntry
                value={pwConfirm}
                onChangeText={setPwConfirm}
              />
            </View>

            {/* 전화번호 */}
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

            {/* 가입 버튼 */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSignup} activeOpacity={0.8}>
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                <Text style={styles.submitButtonText}>가입하기</Text>
              </LinearGradient>
            </TouchableOpacity>

          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width - 32,
    maxHeight: height * 0.85,
    backgroundColor: '#1F2937',
    borderRadius: 20,
    padding: 24,
    maxWidth: 450,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingBottom: 10,
  },
  label: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 8,
    marginTop: 12,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151',
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 52,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    color: '#FFFFFF',
    fontSize: 15,
  },
  submitButton: {
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
  },
  gradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});