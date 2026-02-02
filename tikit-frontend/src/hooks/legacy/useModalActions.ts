import { useCallback } from 'react';
import { ScanPurpose, ModalType } from '@/app/state/app.types';

export function useModalActions(dispatch: React.Dispatch<any>) {
  const openScanModal = useCallback(
    (purpose: ScanPurpose, payload?: Record<string, any>) => {
      dispatch({
        type: 'OPEN_SCAN_MODAL',
        purpose,
        payload,
      });
    },
    [dispatch]
  );

  const closeScanModal = useCallback(() => {
    dispatch({ type: 'CLOSE_SCAN_MODAL' });
  }, [dispatch]);

  const openModal = useCallback(
    (modal: ModalType, payload?: Record<string, any>) => {
      dispatch({
        type: 'OPEN_MODAL',
        modal,
        payload,
      });
    },
    [dispatch]
  );

  const closeModal = useCallback(() => {
    dispatch({ type: 'CLOSE_MODAL' });
  }, [dispatch]);

  return {
    openScanModal,
    closeScanModal,
    openModal,
    closeModal,
  };
}
