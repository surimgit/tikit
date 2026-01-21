import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

interface BiometricTestProps {
  theme?: 'dark' | 'light' | 'otaku';
}

export function BiometricTest({ theme = 'dark' }: BiometricTestProps) {
  const [isSupported, setIsSupported] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [biometricTypes, setBiometricTypes] = useState<string[]>([]);
  const [authResult, setAuthResult] = useState<string | null>(null);
  const [securityLevel, setSecurityLevel] = useState<number | null>(null);

  useEffect(() => {
    checkBiometricSupport();
  }, []);

  const checkBiometricSupport = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      setIsSupported(compatible);

      if (compatible) {
        const enrolled = await LocalAuthentication.isEnrolledAsync();
        setIsEnrolled(enrolled);

        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        const typeNames = types.map(type => {
          switch (type) {
            case LocalAuthentication.AuthenticationType.FINGERPRINT:
              return '지문';
            case LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION:
              return '얼굴인식';
            case LocalAuthentication.AuthenticationType.IRIS:
              return '홍채';
            default:
              return '알 수 없음';
          }
        });
        setBiometricTypes(typeNames);

        const level = await LocalAuthentication.getEnrolledLevelAsync();
        setSecurityLevel(level);
      }
    } catch (error) {
      console.error('생체 인증 확인 실패:', error);
    }
  };

  const handleAuthenticate = async () => {
    try {
      if (!isSupported) {
        Alert.alert('지원 안됨', '이 기기는 생체 인증을 지원하지 않습니다.');
        return;
      }

      if (!isEnrolled) {
        Alert.alert('등록 필요', '먼저 기기 설정에서 생체 인증을 등록해주세요.');
        return;
      }

      setAuthResult('인증 중...');

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: '생체 인증을 진행해주세요',
        cancelLabel: '취소',
        disableDeviceFallback: false,
        fallbackLabel: '비밀번호 사용',
      });

      if (result.success) {
        setAuthResult('✅ 인증 성공!');
        Alert.alert('성공', '생체 인증이 성공했습니다!');
      } else {
        setAuthResult(`❌ 인증 실패: ${result.error || '알 수 없는 오류'}`);
        Alert.alert('실패', `인증에 실패했습니다: ${result.error}`);
      }
    } catch (error: any) {
      setAuthResult(`⚠️ 오류: ${error.message}`);
      Alert.alert('오류', error.message || '알 수 없는 오류가 발생했습니다.');
    }
  };

  const handleAuthenticateStrict = async () => {
    try {
      setAuthResult('인증 중 (생체 전용)...');

      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: '생체 인증만 사용 가능',
        cancelLabel: '취소',
        disableDeviceFallback: true, // 비밀번호 대체 불가
      });

      if (result.success) {
        setAuthResult('✅ 생체 인증 성공!');
        Alert.alert('성공', '생체 인증만으로 성공했습니다!');
      } else {
        setAuthResult(`❌ 실패: ${result.error || '알 수 없음'}`);
      }
    } catch (error: any) {
      setAuthResult(`⚠️ 오류: ${error.message}`);
    }
  };

  const styles = getStyles(theme);

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>🔐 생체 인증 테스트</Text>
          <Text style={styles.subtitle}>expo-local-authentication</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>기기 정보</Text>
          <View style={styles.infoBox}>
            <InfoRow label="하드웨어 지원" value={isSupported ? '✅ 지원됨' : '❌ 지원 안됨'} />
            <InfoRow label="생체 등록" value={isEnrolled ? '✅ 등록됨' : '❌ 등록 안됨'} />
            <InfoRow label="보안 레벨" value={securityLevel !== null ? `${securityLevel}` : '알 수 없음'} />
            <InfoRow
              label="지원 타입"
              value={biometricTypes.length > 0 ? biometricTypes.join(', ') : '없음'}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>인증 테스트</Text>

          <TouchableOpacity
            style={[styles.button, styles.primaryButton]}
            onPress={handleAuthenticate}
            disabled={!isSupported || !isEnrolled}
          >
            <Text style={styles.buttonIcon}>🔓</Text>
            <Text style={styles.buttonText}>생체 인증 시작</Text>
            <Text style={styles.buttonSubtext}>(비밀번호 대체 가능)</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.secondaryButton]}
            onPress={handleAuthenticateStrict}
            disabled={!isSupported || !isEnrolled}
          >
            <Text style={styles.buttonIcon}>🔒</Text>
            <Text style={styles.buttonText}>생체 전용 인증</Text>
            <Text style={styles.buttonSubtext}>(비밀번호 대체 불가)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.button, styles.refreshButton]} onPress={checkBiometricSupport}>
            <Text style={styles.buttonIcon}>🔄</Text>
            <Text style={styles.buttonText}>정보 새로고침</Text>
          </TouchableOpacity>
        </View>

        {authResult && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>인증 결과</Text>
            <View style={styles.resultBox}>
              <Text style={styles.resultText}>{authResult}</Text>
            </View>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💡 사용 예시</Text>
          <View style={styles.infoBox}>
            <Text style={styles.useCaseText}>• 민감한 명함 열람 시 본인 확인</Text>
            <Text style={styles.useCaseText}>• 명함 교환 전 보안 검증</Text>
            <Text style={styles.useCaseText}>• 앱 잠금/해제 기능</Text>
            <Text style={styles.useCaseText}>• 결제 승인 (실제 구현 시)</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={infoRowStyles.row}>
      <Text style={infoRowStyles.label}>{label}:</Text>
      <Text style={infoRowStyles.value}>{value}</Text>
    </View>
  );
}

const infoRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  label: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '500',
  },
  value: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

function getStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const bgColor = isDark ? '#111827' : isOtaku ? '#FFB6C1' : '#F9FAFB';
  const cardBg = isDark ? '#1F2937' : isOtaku ? '#FFC0CB' : '#FFFFFF';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#111827';

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: bgColor,
    },
    scrollView: {
      flex: 1,
    },
    content: {
      padding: 20,
      paddingBottom: 40,
    },
    header: {
      alignItems: 'center',
      marginBottom: 24,
      paddingTop: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: textColor,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: '#9CA3AF',
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: textColor,
      marginBottom: 12,
    },
    infoBox: {
      backgroundColor: cardBg,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.05)',
    },
    button: {
      backgroundColor: cardBg,
      borderRadius: 16,
      padding: 20,
      alignItems: 'center',
      marginBottom: 12,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    primaryButton: {
      backgroundColor: '#3B82F6',
    },
    secondaryButton: {
      backgroundColor: '#8B5CF6',
    },
    refreshButton: {
      backgroundColor: '#10B981',
    },
    buttonIcon: {
      fontSize: 32,
      marginBottom: 8,
    },
    buttonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '600',
      marginBottom: 4,
    },
    buttonSubtext: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: 12,
    },
    resultBox: {
      backgroundColor: cardBg,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },
    resultText: {
      color: textColor,
      fontSize: 16,
      textAlign: 'center',
      fontWeight: '500',
    },
    useCaseText: {
      color: '#9CA3AF',
      fontSize: 14,
      lineHeight: 24,
    },
  });
}
