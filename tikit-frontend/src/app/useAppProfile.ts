import { useCallback, useEffect } from 'react';

type UseAppProfileParams = {
  isLoggedIn: boolean;
  accessToken: string | null;
  userId?: number;
  loadMyInfo: (tokenOverride?: string) => Promise<any>;
  setUserInfo: (user: any) => void;
  loadMyPasses: (token: string, userId: number) => Promise<void>;
};

export function useAppProfile({
  isLoggedIn,
  accessToken,
  userId,
  loadMyInfo,
  setUserInfo,
  loadMyPasses,
}: UseAppProfileParams) {
  useEffect(() => {
    if (!isLoggedIn || !accessToken || !userId) return;
    loadMyPasses(accessToken, userId);
  }, [isLoggedIn, accessToken, userId, loadMyPasses]);

  const onPassRefresh = useCallback(() => {
    if (!accessToken || !userId) return;
    loadMyPasses(accessToken, userId);
  }, [accessToken, userId, loadMyPasses]);

  const handleProfileUpdated = useCallback(async (nextUserInfo: any) => {
    if (accessToken) {
      try {
        await loadMyInfo(accessToken);
        return;
      } catch (e) {
        console.warn('[App] 프로필 갱신 실패, fallback to local update:', e);
      }
    }

    if (nextUserInfo) {
      setUserInfo(nextUserInfo);
    }
  }, [accessToken, loadMyInfo, setUserInfo]);

  return {
    onPassRefresh,
    handleProfileUpdated,
  };
}
