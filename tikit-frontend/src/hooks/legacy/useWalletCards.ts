import { useState, useEffect } from 'react';
import { fetchWalletCards, fetchWalletTrashList } from '@/services/wallet';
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

      if (!isSuccess(result)) {
        console.error('[WalletCards] ❌ 받은 명함 조회 실패:', result.message);
        setError(result.message || '받은 명함을 불러올 수 없습니다.');
        setWalletCards([]);
        return;
      }

      const activeCards = result.data.cards || [];
      console.log('[WalletCards] ✅ 받은 명함 목록:', activeCards.length, '개');

      // 휴지통 목록 병합
      let trashCards: any[] = [];
      try {
        console.log('[WalletCards] 휴지통 명함 목록 조회 중...');
        const trashResult = await fetchWalletTrashList(accessToken);
        if (isSuccess(trashResult)) {
          trashCards = (trashResult.data.cards || []).map((card) => ({
            ...card,
            status: 'TRASH',
          }));
          console.log('[WalletCards] ✅ 휴지통 명함 목록:', trashCards.length, '개');
        } else {
          console.warn('[WalletCards] ⚠️ 휴지통 명함 조회 실패:', trashResult.message);
        }
      } catch (trashError: any) {
        console.warn('[WalletCards] ⚠️ 휴지통 명함 조회 오류:', trashError?.message || trashError);
      }

      // 중복 제거 (cardId 기준) 및 상태 업데이트
      const allCards = [...activeCards, ...trashCards];
      const uniqueCards = Array.from(new Map(allCards.map((card) => [card.cardId, card])).values());

      setWalletCards(uniqueCards);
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
