import { useEffect } from 'react';
import { AppState } from '@/app/state/app.types';

interface UseLoginHandlerProps {
  isLoggedIn: boolean;
  state: AppState;
  dispatch: (action: any) => void;
}

/**
 * 로그인 상태 동기화 hook
 * - isLoggedIn이 true가 되고 앱이 아직 시작되지 않았으면 START_APP 디스패치
 * @param isLoggedIn 사용자 로그인 상태
 * @param state 앱 상태
 * @param dispatch 상태 업데이트 함수
 */
export function useLoginHandler({ isLoggedIn, state, dispatch }: UseLoginHandlerProps): void {
  useEffect(() => {
    // 로그인 감지: 로그인하면 앱 시작
    if (isLoggedIn && !state.screen.hasStarted) {
      console.log('🚀 START_APP 디스패치');
      dispatch({ type: 'START_APP' });
    }
  }, [isLoggedIn, state.screen.hasStarted, dispatch]);
}
