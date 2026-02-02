import { useState, useEffect } from 'react';
import { fetchWalletCards } from '@/services/wallet';
import { isSuccess } from '@/utils/http';

export function useWalletCards(isLoggedIn: boolean, accessToken: string | null) {
  const [walletCards, setWalletCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadWalletCards = async () => {
    if (!isLoggedIn || !accessToken) {
      setWalletCards([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('[WalletCards] 받은 명함 목록 조회 중...');
      const result = await fetchWalletCards(accessToken);
      
      if (isSuccess(result)) {
        console.log('[WalletCards] ✅ 받은 명함 목록:', result.data.cards.length, '개');
        setWalletCards(result.data.cards);
      } else {
        console.error('[WalletCards] ❌ 받은 명함 조회 실패:', result.message);
        setError(result.message || '받은 명함을 불러올 수 없습니다.');
        setWalletCards([]);
      }
    } catch (err: any) {
      console.error('[WalletCards] ❌ 받은 명함 조회 실패:', err);
      setError(err?.message || '받은 명함을 불러올 수 없습니다.');
      setWalletCards([]);
    } finally {
      setLoading(false);
    }
  };

  // 로그인 상태 변경 시 자동 로드
  useEffect(() => {
    loadWalletCards();
  }, [isLoggedIn, accessToken]);

  return {
    walletCards,
    setWalletCards,
    loading,
    error,
    refresh: loadWalletCards,
  };
}
