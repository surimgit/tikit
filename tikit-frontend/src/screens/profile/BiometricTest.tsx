import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import Toast from 'react-native-toast-message';

// Local Authentication 관련 모듈
import * as LocalAuthentication from 'expo-local-authentication';
import { biometricTestStyles, infoRowStyles } from '@/styles/screens/other/biometricTest.styles';

interface BiometricTestProps {

}

export function BiometricTest({ }: BiometricTestProps) {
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
        Toast.show({
          type: 'error',
          text1: '이 기기는 생체 인증을 지원하지 않습니다.',
        });
        return;
      }

      if (!isEnrolled) {
        Toast.show({
          type: 'error',
          text1: '먼저 기기 설정에서 생체 인증을 등록해주세요.',
        });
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
        Toast.show({
          type: 'success',
          text1: '생체 인증이 성공했습니다!',
        });

      } else {
        setAuthResult(`❌ 인증 실패: ${result.error || '알 수 없는 오류'}`);
        Toast.show({
          type: 'error',
          text1: `인증에 실패했습니다: ${result.error}`,
        });
      }
    } catch (error: any) {
      setAuthResult(`⚠️ 오류: ${error.message}`);
      Toast.show({
        type: 'error',
        text1: error.message || '알 수 없는 오류가 발생했습니다.',
      });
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
        Toast.show({
          type: 'success',
          text1: '생체 인증만으로 성공했습니다!',
        });
      } else {
        setAuthResult(`❌ 실패: ${result.error || '알 수 없음'}`);
      }
    } catch (error: any) {
      setAuthResult(`⚠️ 오류: ${error.message}`);
    }
  };

  const styles = biometricTestStyles;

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
