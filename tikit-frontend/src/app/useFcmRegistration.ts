import { useEffect, useRef } from 'react';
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
  const registerRef = useRef(registerFCMToken);
  const initInFlightRef = useRef(false);
  const lastRegisteredRef = useRef<{ token: string; deviceId: string } | null>(null);

  useEffect(() => {
    registerRef.current = registerFCMToken;
  }, [registerFCMToken]);

  useEffect(() => {
    if (!isLoggedIn || !accessToken) {
      console.log('[FCM] 로그인되지 않음 또는 토큰 없음');
      initInFlightRef.current = false;
      lastRegisteredRef.current = null;
      return;
    }

    if (initInFlightRef.current) {
      return;
    }

    let cancelled = false;

    const initFCM = async () => {
      initInFlightRef.current = true;
      try {
        console.log('[FCM] 초기화 시작');

        console.log('[FCM] 권한 요청 중...');
        const authStatus = await messaging().requestPermission();
        console.log('[FCM] 권한 상태:', authStatus);

        console.log('[FCM] 토큰 획득 중...');
        const fcmToken = await messaging().getToken();
        console.log('[FCM] 토큰 획득 완료:', fcmToken);

        if (!fcmToken || cancelled) {
          return;
        }

        const deviceId = await getUniqueId();
        if (cancelled) return;

        const alreadyRegistered =
          lastRegisteredRef.current?.token === fcmToken &&
          lastRegisteredRef.current?.deviceId === deviceId;

        if (alreadyRegistered) {
          console.log('[FCM] 동일 토큰/디바이스 등록은 스킵');
          return;
        }

        console.log('[FCM] 디바이스 ID:', deviceId);
        console.log('[FCM] 백엔드에 등록 중...');

        await registerRef.current(fcmToken, 'ANDROID', deviceId);
        lastRegisteredRef.current = { token: fcmToken, deviceId };
        console.log('[FCM] 백엔드 등록 완료');
      } catch (error) {
        console.error('[FCM] 초기화 실패:', error);
      } finally {
        initInFlightRef.current = false;
      }
    };

    initFCM();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, accessToken]);

  useEffect(() => {
    if (!isLoggedIn || !accessToken) return;

    const unsub = messaging().onTokenRefresh(async (newToken) => {
      try {
        console.log('[FCM] 토큰 갱신 감지:', newToken);

        if (!newToken) return;

        const deviceId = await getUniqueId();

        const alreadyRegistered =
          lastRegisteredRef.current?.token === newToken &&
          lastRegisteredRef.current?.deviceId === deviceId;

        if (alreadyRegistered) {
          console.log('[FCM] 동일 갱신 토큰 등록은 스킵');
          return;
        }

        console.log('[FCM] 디바이스 ID(갱신):', deviceId);

        await registerRef.current(newToken, 'ANDROID', deviceId);
        lastRegisteredRef.current = { token: newToken, deviceId };
        console.log('[FCM] 갱신 토큰 백엔드 재등록 완료');
      } catch (e) {
        console.error('[FCM] 토큰 갱신 처리 실패:', e);
      }
    });

    return () => {
      unsub();
    };
  }, [isLoggedIn, accessToken]);
};
