// src/hooks/useBiometric.ts
import ReactNativeBiometrics from 'react-native-biometrics';
import { useState } from 'react';
import { Alert } from 'react-native';

export const useBiometric = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false); // 생체 인증 완료 여부

  const authenticate = async () => {
    const rnBiometrics = new ReactNativeBiometrics();
    
    try {
      const { available } = await rnBiometrics.isSensorAvailable();
      
      if (available) {
        const { success } = await rnBiometrics.simplePrompt({
          promptMessage: '출입증 인증을 위해 생체 정보를 입력하세요',
          cancelButtonText: '취소',
        });

        if (success) {
          setIsAuthenticated(true);
          Alert.alert('인증 성공', '출입증이 활성화되었습니다.');
          return true;
        }
      } else {
        Alert.alert('오류', '이 기기에서는 생체 인증을 사용할 수 없습니다.');
      }
    } catch (error) {
      console.error(error);
    }
    return false;
  };

  return { isAuthenticated, authenticate };
};