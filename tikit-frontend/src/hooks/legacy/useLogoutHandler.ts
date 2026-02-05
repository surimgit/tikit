import { useEffect } from 'react';
import { AppState } from '@/app/state/app.types';

interface UseLogoutHandlerProps {
  isLoggedIn: boolean;
  state: AppState;
  dispatch: (action: any) => void;
}

/**
 * 로그아웃 감지 및 앱 상태 리셋 hook
 * - isLoggedIn이 false로 변경되면 앱 상태를 초기화하고 MainLanding으로 리다이렉트
 * @param isLoggedIn 사용자 로그인 상태
 * @param state 앱 상태
 * @param dispatch 상태 업데이트 함수
 */
export function useLogoutHandler({ isLoggedIn, state, dispatch }: UseLogoutHandlerProps): void {
  useEffect(() => {
    // 로그아웃 감지: isLoggedIn이 false가 되면 MainLanding으로 이동
    if (!isLoggedIn && state.screen.hasStarted) {
      console.log('🚪 LOGOUT 감지: 앱 상태 리셋하고 MainLanding으로 이동');
      dispatch({ type: 'RESET_APP' });
    }
  }, [isLoggedIn, state.screen.hasStarted, dispatch]);
}
