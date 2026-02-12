import { useMemo, useState } from 'react';

type UseAppHeaderParams = {
  hasStarted: boolean;
  currentView: string;
  myCards: Array<{ designTemplate?: number; cardType?: string }>;
};

export function useAppHeader({ hasStarted, currentView, myCards }: UseAppHeaderParams) {
  const [activeTab, setActiveTab] = useState<'card' | 'pass'>('card');
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  const showAppChrome = useMemo(
    () => hasStarted && currentView !== 'chat_detail' && currentView !== 'invite_user',
    [hasStarted, currentView],
  );

  const currentCardType = useMemo(
    () => myCards[activeCardIndex]?.designTemplate ?? myCards[activeCardIndex]?.cardType,
    [myCards, activeCardIndex],
  );

  return {
    activeTab,
    setActiveTab,
    activeCardIndex,
    setActiveCardIndex,
    showAppChrome,
    currentCardType,
  };
}
