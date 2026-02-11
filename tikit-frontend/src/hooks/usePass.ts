import { useState, useEffect, useCallback } from 'react';
import { PassDetailResponse } from '@/types/pass';
import { getPassList } from '@/services/pass';
import { isSuccess } from '@/utils/http';
import { getMyInfo } from '@/services/user';

export function useMyPasses(isLoggedIn: boolean, accessToken: string | null) {
  const [myPasses, setMyPasses] = useState<Partial<PassDetailResponse>[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);

  const loadMyPasses = useCallback(async (token: string, uid: number) => {
    setIsLoading(true);
    try {
      const result = await getPassList(token, { userId: uid });
      if (isSuccess(result)) setMyPasses(result.data.items);
      else console.error('❌ 내 출입증 조회 실패:', result.message, result);
    } catch (e) {
      console.error('💥 내 출입증 조회 예외:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn || !accessToken) return;

    let cancelled = false;

    (async () => {
      setIsLoading(true);
      try {
        // 1) userId 없으면 먼저 내 정보 조회
        let uid = userId;
        if (uid == null) {
          const me = await getMyInfo(accessToken);
          if (!isSuccess(me)) {
            console.error('❌ 내 정보 조회 실패:', me.message, me);
            return;
          }
          uid = me.data.userId;
          if (typeof uid !== 'number') {
            console.error('❌ userId 필드가 응답에 없음:', me.data);
            return;
          }
          if (!cancelled) setUserId(uid);
        }

        // 2) pass list 호출
        if (!cancelled) await loadMyPasses(accessToken, uid!);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isLoggedIn, accessToken, userId, loadMyPasses]);

  return { myPasses, setMyPasses, isLoading, loadMyPasses };
}
