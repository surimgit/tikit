import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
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
import { accountPageStyles as styles } from '@/styles/components/sidebar/accountPage.styles';
import Toast from 'react-native-toast-message';
import { toastConfig } from '@/config/toastConfig';
import { UserInfo } from '@/hooks/legacy/useAuth';
import { updateMyInfo } from '@/services/user';
import { isSuccess } from '@/utils/http';
interface AccountPageProps {
  onBack: () => void;
  userInfo?: UserInfo | null;
  accessToken?: string | null;
  onProfileUpdated?: (next: UserInfo | null) => void;
}

export function AccountPage({ onBack, userInfo, accessToken, onProfileUpdated }: AccountPageProps) {
  const [name, setName] = useState(userInfo?.nickname || '홍길동');
  const [email] = useState('user@email.com');
  const isKakaoUser = (userInfo?.provider || '').toLowerCase() === 'kakao';
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    setName(userInfo?.nickname || '홍길동');
  }, [userInfo?.nickname]);

  const handleSaveProfile = async () => {
    if (!accessToken) {
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '로그인 정보가 없어 저장할 수 없습니다.',
      });
      return;
    }

    const trimmed = name.trim();
    if (!trimmed) {
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '이름을 입력해주세요.',
      });
      return;
    }

    const response = await updateMyInfo(accessToken, { name: trimmed });
    if (isSuccess(response)) {
      const next: UserInfo = {
        ...(userInfo || {}),
        name: response.data.name,
        nickname: response.data.name,
      };
      onProfileUpdated?.(next);
      Toast.show({
        type: 'success',
        text1: '저장 완료',
        text2: '프로필 정보가 저장되었습니다.',
      });
    } else {
      Toast.show({
        type: 'error',
        text1: '저장 실패',
        text2: response.message || '프로필 저장 중 문제가 발생했습니다.',
      });
    }
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Toast.show({
        type: 'error',
        text1: '알림',
        text2: '모든 필드를 입력해주세요.',
      });
      return;
    }
    if (newPassword !== confirmPassword) {
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '새 비밀번호가 일치하지 않습니다.',
      });
      return;
    }
    if (newPassword.length < 8) {
        Toast.show({
          type: 'error',
          text1: '오류',
          text2: '비밀번호는 8자 이상이어야 합니다.',
        });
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

            {isKakaoUser ? (
              <View style={styles.passwordToggleButton}>
                <Feather name="lock" size={16} color="white" />
                <Text style={styles.passwordToggleText}>카카오 계정은 비밀번호 변경 불가</Text>
              </View>
            ) : !showPasswordChange ? (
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
      <Toast config={toastConfig} />
    </SafeAreaView>
  );
}
