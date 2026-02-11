import { useEffect, useState } from 'react';
import messaging from '@react-native-firebase/messaging';
import { Platform } from 'react-native';

export function useFCMReady(isLoggedIn: boolean, accessToken?: string | null) {
  const [ready, setReady] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    let unsubTokenRefresh: (() => void) | undefined;

    const run = async () => {
      if (!isLoggedIn || !accessToken) {
        setReady(false);
        setToken(null);
        return;
      }

      // permission
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (!enabled) {
        setReady(false);
        return;
      }

      // token
      const t = await messaging().getToken();
      setToken(t);
      setReady(!!t);

      // (선택) 서버 등록: 네 프로젝트에 이미 있을 가능성 큼
      // await registerFcmToken(accessToken, t);

      // token refresh subscribe
      unsubTokenRefresh = messaging().onTokenRefresh(async (newToken) => {
        setToken(newToken);
        setReady(!!newToken);
        // await registerFcmToken(accessToken, newToken);
      });
    };

    run().catch(() => setReady(false));

    return () => {
      unsubTokenRefresh?.();
    };
  }, [isLoggedIn, accessToken]);

  return { fcmReady: ready, fcmToken: token };
}
