import { useCallback, useEffect, useRef } from 'react';
import type { Dispatch } from 'react';
import { BackHandler, Platform } from 'react-native';
import type { AppAction, AppState } from '@/app/state/app.types';
import type { MyCardSummary } from '@/types/mycard';

type UseAppNavigationParams = {
  state: AppState;
  dispatch: Dispatch<AppAction>;
};

export function useAppNavigation({ state, dispatch }: UseAppNavigationParams) {
  const currentViewRef = useRef(state.screen.currentView);
  const lastExchangeViewAtRef = useRef(0);
  const viewHistoryRef = useRef([state.screen.currentView]);

  useEffect(() => {
    currentViewRef.current = state.screen.currentView;
    const history = viewHistoryRef.current;
    const last = history[history.length - 1];

    if (last !== state.screen.currentView) {
      history.push(state.screen.currentView);
    }

    if (state.screen.currentView === 'exchange' || state.screen.currentView === 'nfc_exchange') {
      lastExchangeViewAtRef.current = Date.now();
    }
  }, [state.screen.currentView]);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (state.modal.type && state.modal.type !== 'NONE') {
        dispatch({ type: 'CLOSE_MODAL' });
        return true;
      }

      if (state.screen.selectedCard) {
        dispatch({ type: 'SELECT_CARD', card: null });
        return true;
      }

      if (state.screen.selectedMyCard) {
        dispatch({ type: 'DESELECT_MY_CARD' });
        return true;
      }

      const history = viewHistoryRef.current;
      if (history.length > 1) {
        history.pop();
        const prev = history[history.length - 1];
        dispatch({ type: 'NAVIGATE', view: prev });
        return true;
      }

      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, [dispatch, state.modal.type, state.screen.selectedCard, state.screen.selectedMyCard]);

  const handleCardReceived = useCallback((card: MyCardSummary): void => {
    if (
      currentViewRef.current === 'exchange' ||
      currentViewRef.current === 'nfc_exchange' ||
      Date.now() - lastExchangeViewAtRef.current < 3000
    ) {
      console.log('[App] 교환 진행 중이므로 자동 이동 방지');
      return;
    }

    dispatch({ type: 'SELECT_CARD', card });
    dispatch({ type: 'NAVIGATE', view: 'contacts' });
    dispatch({ type: 'CLOSE_MODAL' });
  }, [dispatch]);

  return {
    handleCardReceived,
  };
}
