import { useCallback, useState } from 'react';
import type { Dispatch } from 'react';
import type { AppAction, ModalType, ViewType } from '@/app/state/app.types';

type UseHamburgerMenuParams = {
  dispatch: Dispatch<AppAction>;
  handleLogout: () => Promise<boolean>;
};

export function useHamburgerMenu({ dispatch, handleLogout }: UseHamburgerMenuParams) {
  const [isHamburgerOpen, setIsHamburgerOpen] = useState(false);

  const closeHamburger = useCallback(() => {
    setIsHamburgerOpen(false);
  }, []);

  const openHamburger = useCallback(() => {
    setIsHamburgerOpen(true);
  }, []);

  const openModal = useCallback((modal: ModalType) => {
    closeHamburger();
    dispatch({ type: 'OPEN_MODAL', modal });
  }, [closeHamburger, dispatch]);

  const navigateTo = useCallback((view: ViewType) => {
    closeHamburger();
    dispatch({ type: 'NAVIGATE', view });
  }, [closeHamburger, dispatch]);

  const openScanner = useCallback(() => {
    closeHamburger();
    dispatch({ type: 'OPEN_SCAN_MODAL', purpose: 'ADD_CARD' });
  }, [closeHamburger, dispatch]);

  const onLogout = useCallback(async () => {
    closeHamburger();
    await handleLogout();
  }, [closeHamburger, handleLogout]);

  return {
    isHamburgerOpen,
    openHamburger,
    closeHamburger,
    openModal,
    navigateTo,
    openScanner,
    onLogout,
  };
}
