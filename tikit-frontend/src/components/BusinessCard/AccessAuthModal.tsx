import React, { useEffect, useState } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { accessAuthModalStyles as styles } from '@/styles/components/BusinessCard/accessAuthModal.styles';

interface AccessAuthModalProps {
  visible: boolean;
  onComplete: () => void;
  onCancel: () => void;
}

export function AccessAuthModal({ visible, onComplete, onCancel }: AccessAuthModalProps) {
  const [status, setStatus] = useState<'waiting' | 'authenticating'>('waiting');

  // 인증하기 버튼 클릭
  const handleAuth = () => {
    setStatus('authenticating');
    // 0.5초 후 자동으로 성공 페이지로
    setTimeout(() => {
      onComplete();
      setStatus('waiting'); // 리셋
    }, 500);
  };

  // 모달 닫힐 때 상태 리셋
  useEffect(() => {
    if (!visible) {
      setStatus('waiting');
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* 헤더 */}
          <Text style={styles.title}>인증 대기 중</Text>
          <Text style={styles.subtitle}>출입증을 단말기에 가까이 대주세요</Text>

          {/* 출입증 아이콘 */}
          <View style={styles.iconContainer}>
            <View style={styles.passIcon}>
              <Feather name="credit-card" size={80} color="#9CA3AF" />
            </View>
          </View>

          {/* 인증하기 버튼 */}
          <TouchableOpacity 
            style={styles.authButton} 
            onPress={handleAuth}
            disabled={status === 'authenticating'}
          >
            <LinearGradient
              colors={['#9CA3AF', '#D1D5DB']} // 출입증 은색 그라데이션
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.gradientButton}
            >
              <Text style={styles.authButtonText}>
                {status === 'authenticating' ? '인증 중...' : '인증하기'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* 안내 문구 */}
          <Text style={styles.hint}>단말기에 가까이 대면 자동으로 인증됩니다</Text>

          {/* 취소 버튼 */}
          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Feather name="x" size={18} color="#9CA3AF" />
            <Text style={styles.cancelText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
