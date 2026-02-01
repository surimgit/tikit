import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Alert,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface AccountPageProps {
  onBack: () => void;
}

export function AccountPage({ onBack }: AccountPageProps) {
  const [name, setName] = useState('홍길동');
  const [email] = useState('user@email.com');
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSaveProfile = () => {
    // TODO: Implement save functionality
    console.log('Profile saved:', name);
    Alert.alert('저장 완료', '프로필 정보가 저장되었습니다.');
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('알림', '모든 필드를 입력해주세요.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('오류', '새 비밀번호가 일치하지 않습니다.');
      return;
    }
    if (newPassword.length < 8) {
        Alert.alert('오류', '비밀번호는 8자 이상이어야 합니다.');
        return;
    }

    // TODO: Implement password change
    console.log('Password changed');
    Alert.alert('성공', '비밀번호가 변경되었습니다.', [
      {
        text: '확인',
        onPress: () => {
          setShowPasswordChange(false);
          setCurrentPassword('');
          setNewPassword('');
          setConfirmPassword('');
        },
      },
    ]);
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '계정 삭제',
      '정말로 계정을 삭제하시겠습니까?\n이 작업은 되돌릴 수 없습니다.',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            console.log('Account deleted');
            // TODO: Navigate to login or perform deletion logic
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />
      
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Feather name="chevron-left" size={24} color="#9CA3AF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>계정 관리</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView style={styles.content} contentContainerStyle={{ paddingBottom: 40 }}>
          {/* Profile Photo Section */}
          <View style={styles.profileSection}>
            <View style={styles.profileImageContainer}>
              <LinearGradient
                colors={['#7C3AED', '#8B5CF6']} // Violet-600 to Purple-500
                style={styles.profileImage}
              >
                <Feather name="user" size={40} color="white" />
              </LinearGradient>
              <TouchableOpacity style={styles.cameraButton}>
                <Feather name="camera" size={16} color="white" />
              </TouchableOpacity>
            </View>
            <Text style={styles.profileChangeText}>프로필 사진 변경</Text>
          </View>

          {/* Basic Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>기본 정보</Text>

            {/* Name Field */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>이름</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                style={styles.input}
                placeholder="이름을 입력하세요"
                placeholderTextColor="#6B7280"
              />
            </View>

            {/* Email Field (Read-only) */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>이메일</Text>
              <TextInput
                value={email}
                editable={false}
                style={[styles.input, styles.disabledInput]}
              />
              <Text style={styles.helperText}>이메일은 변경할 수 없습니다</Text>
            </View>

            {/* Save Button */}
            <TouchableOpacity onPress={handleSaveProfile} activeOpacity={0.8}>
              <LinearGradient
                colors={['#7C3AED', '#8B5CF6']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.saveButton}
              >
                <Text style={styles.saveButtonText}>저장</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>

          {/* Password Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>비밀번호</Text>

            {!showPasswordChange ? (
              <TouchableOpacity
                onPress={() => setShowPasswordChange(true)}
                style={styles.passwordToggleButton}
              >
                <Feather name="lock" size={16} color="white" />
                <Text style={styles.passwordToggleText}>비밀번호 변경</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.passwordForm}>
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>현재 비밀번호</Text>
                  <TextInput
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    secureTextEntry
                    style={styles.input}
                    placeholder="현재 비밀번호"
                    placeholderTextColor="#6B7280"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>새 비밀번호</Text>
                  <TextInput
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                    style={styles.input}
                    placeholder="새 비밀번호 (8자 이상)"
                    placeholderTextColor="#6B7280"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.label}>비밀번호 확인</Text>
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                    style={styles.input}
                    placeholder="새 비밀번호 확인"
                    placeholderTextColor="#6B7280"
                  />
                </View>

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    onPress={() => {
                      setShowPasswordChange(false);
                      setCurrentPassword('');
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    style={styles.cancelButton}
                  >
                    <Text style={styles.cancelButtonText}>취소</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handlePasswordChange}
                    style={{ flex: 1 }}
                    activeOpacity={0.8}
                  >
                    <LinearGradient
                      colors={['#7C3AED', '#8B5CF6']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={styles.changeButton}
                    >
                      <Text style={styles.saveButtonText}>변경</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </View>
              </View>
            )}
          </View>

          {/* Danger Zone */}
          <View style={styles.dangerSection}>
            <Text style={styles.dangerTitle}>위험 구역</Text>
            <TouchableOpacity
              onPress={handleDeleteAccount}
              style={styles.deleteButton}
            >
              <Feather name="trash-2" size={16} color="#F87171" />
              <Text style={styles.deleteButtonText}>계정 삭제</Text>
            </TouchableOpacity>
            <Text style={styles.dangerHelperText}>
              계정을 삭제하면 모든 데이터가 영구적으로 삭제됩니다
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Gray-900
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937', // Gray-800
    backgroundColor: '#111827',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  profileSection: {
    paddingVertical: 32,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  profileImageContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  profileImage: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 40,
    height: 40,
    backgroundColor: '#7C3AED',
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#111827', // Match background color for outline effect
  },
  profileChangeText: {
    color: '#9CA3AF', // Gray-400
    fontSize: 14,
  },
  section: {
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#9CA3AF',
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    color: '#D1D5DB', // Gray-300
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#1F2937', // Gray-800
    borderWidth: 1,
    borderColor: '#374151', // Gray-700
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: 'white',
    fontSize: 16,
  },
  disabledInput: {
    backgroundColor: 'rgba(31, 41, 55, 0.5)',
    color: '#6B7280', // Gray-500
  },
  helperText: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 8,
  },
  saveButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  passwordToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  passwordToggleText: {
    color: 'white',
    fontWeight: '500',
    fontSize: 16,
  },
  passwordForm: {
    gap: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: 'white',
    fontWeight: '500',
    fontSize: 16,
  },
  changeButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerSection: {
    padding: 24,
  },
  dangerTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#F87171', // Red-400
    marginBottom: 16,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(220, 38, 38, 0.1)', // Red-600/10
    borderWidth: 1,
    borderColor: 'rgba(220, 38, 38, 0.3)',
    borderRadius: 12,
    paddingVertical: 12,
    gap: 8,
  },
  deleteButtonText: {
    color: '#F87171',
    fontWeight: '500',
    fontSize: 16,
  },
  dangerHelperText: {
    color: '#6B7280',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 8,
  },
});