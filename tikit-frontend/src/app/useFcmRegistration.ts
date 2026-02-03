import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';
import { getUniqueId } from 'react-native-device-info';

export type UseFcmRegistrationParams = {
  isLoggedIn: boolean;
  accessToken: string | null;
  registerFCMToken: (fcmToken: string, platform: 'ANDROID' | 'IOS', deviceUuid: string) => Promise<any> | void;
};

export const useFcmRegistration = ({
  isLoggedIn,
  accessToken,
  registerFCMToken,
}: UseFcmRegistrationParams) => {
  // FCM 토큰 초기화 (로그인 후)
  useEffect(() => {
    if (!isLoggedIn || !accessToken) {
      console.log('[FCM] 로그인되지 않음 또는 토큰 없음');
      return;
    }

    const initFCM = async () => {
      try {
        console.log('[FCM] 초기화 시작');

        // 1. FCM 권한 요청
        console.log('[FCM] 권한 요청 중...');
        const authStatus = await messaging().requestPermission();
        console.log('[FCM] 권한 상태:', authStatus);

        // 2. FCM 토큰 획득
        console.log('[FCM] 토큰 획득 중...');
        const fcmToken = await messaging().getToken();
        console.log('[FCM] 토큰 획득 완료:', fcmToken);

        if (!fcmToken) {
          console.warn('[FCM] 토큰 획득 실패 - 토큰이 null');
          return;
        }

        // 3. 백엔드에 등록
        const deviceId = await getUniqueId();
        console.log('[FCM] 디바이스 ID:', deviceId);
        console.log('[FCM] 백엔드에 등록 중...');

        await registerFCMToken(fcmToken, 'ANDROID', deviceId);
        console.log('[FCM] ✅ 백엔드 등록 완료');
      } catch (error) {
        console.error('[FCM] ❌ 초기화 실패:', error);
        // 에러가 발생해도 앱은 계속 실행되도록 함
      }
    };

    initFCM();
  }, [isLoggedIn, accessToken, registerFCMToken]);

  // FCM 토큰 갱신 리스너 (로그인 상태에서만)
  useEffect(() => {
    if (!isLoggedIn || !accessToken) return;

    const unsub = messaging().onTokenRefresh(async (newToken) => {
      try {
        console.log('[FCM] 🔄 토큰 갱신 감지:', newToken);

        if (!newToken) return;

        const deviceId = await getUniqueId();
        console.log('[FCM] 디바이스 ID(갱신):', deviceId);

        await registerFCMToken(newToken, 'ANDROID', deviceId);
        console.log('[FCM] ✅ 갱신 토큰 백엔드 재등록 완료');
      } catch (e) {
        console.error('[FCM] ❌ 토큰 갱신 처리 실패:', e);
      }
    });

    return () => {
      unsub();
    };
  }, [isLoggedIn, accessToken, registerFCMToken]);
};
