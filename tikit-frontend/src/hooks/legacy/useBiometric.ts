// src/hooks/legacy/useBiometric.ts
import * as LocalAuthentication from 'expo-local-authentication';
import { useState } from 'react';
import { Platform } from 'react-native';
import Toast from 'react-native-toast-message';

export const useBiometric = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // 생체 인증 완료 여부

  const authenticate = async () => {
    try {
      // 1. 하드웨어 지원 여부 확인
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      if (!hasHardware) {
        console.warn('오류: 이 기기에서는 생체 인증을 사용할 수 없습니다. (하드웨어 미지원)');
        Toast.show({
          type: 'error',
          text1: '오류',
          text2: '이 기기는 생체 인증을 지원하지 않습니다.',
        });
        return false;
      }

      // 2. 생체 정보 등록 여부 확인
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      if (!isEnrolled) {
        console.warn('오류: 기기에 등록된 생체 정보가 없습니다.');
        Toast.show({
          type: 'error',
          text1: '알림',
          text2: '기기 설정에서 지문이나 얼굴 인식을 먼저 등록해주세요.',
        });
        return false;
      }

      // 3. 인증 실행
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: '출입증 인증을 위해 생체 정보를 입력하세요',
        cancelLabel: '취소',
        disableDeviceFallback: false,
        fallbackLabel: '비밀번호 사용',
      });

      if (result.success) {
        setIsAuthenticated(true);
        console.log('인증 성공: 출입증이 활성화되었습니다.');
        return true;
      } else {
        console.log('인증 실패 또는 취소:', result);
        return false;
      }
    } catch (error) {
      console.error('생체 인증 오류:', error);
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '생체 인증 중 알 수 없는 오류가 발생했습니다.',
      });
      return false;
    }
  };

  return { isAuthenticated, authenticate };
};