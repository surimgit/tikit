// src/components/FindIdPwModal.tsx

import React, { useState } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface FindIdPwModalProps {
  visible: boolean;
  onClose: () => void;
}

const { width, height } = Dimensions.get('window');

export default function FindIdPwModal({ visible, onClose }: FindIdPwModalProps) {
  const [activeTab, setActiveTab] = useState<'id' | 'password'>('id');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = () => {
    if (activeTab === 'id') {
      // 아이디 찾기 로직 (임시)
      Alert.alert('인증번호 발송', '인증번호가 휴대폰으로 발송되었습니다.');
    } else {
      // 비밀번호 재설정 로직 (임시)
      Alert.alert('비밀번호 재설정', '비밀번호 재설정 절차를 시작합니다.');
      // 여기에 비밀번호 재설정 모달을 띄우는 로직 추가 가능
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
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit} activeOpacity={0.8}>
              <LinearGradient
                colors={['#8B5CF6', '#7C3AED']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
              >
                <Text style={styles.submitButtonText}>
                  {activeTab === 'id' ? '인증번호 발송' : '비밀번호 재설정'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: width - 48,
    maxWidth: 400,
    backgroundColor: '#1F2937', // bg-gray-800
    borderRadius: 20,
    padding: 24,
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#374151', // bg-gray-700
    borderRadius: 12,
    padding: 4,
    marginBottom: 24,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#6D28D9', // bg-violet-700
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D1D5DB', // text-gray-300
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  form: {
    width: '100%',
  },
  label: {
    fontSize: 14,
    color: '#D1D5DB',
    marginBottom: 8,
    marginTop: 10,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#374151', // bg-gray-700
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
  infoText: {
    fontSize: 12,
    color: '#9CA3AF', // text-gray-400
    textAlign: 'center',
    marginTop: 16,
    lineHeight: 18,
  },
  submitButton: {
    marginTop: 24,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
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