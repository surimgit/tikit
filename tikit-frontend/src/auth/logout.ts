import { API_BASE_URL } from '@/config/api';

/**
 * 서버에 로그아웃 요청 (refresh 토큰 폐기)
 */
export async function logout(accessToken: string): Promise<void> {
  if (!API_BASE_URL) {
    console.warn('EXPO_PUBLIC_API_BASE가 설정되지 않아 서버 로그아웃을 건너뜁니다');
    return;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (response.status === 401) {
      console.warn('이미 로그아웃된 토큰입니다');
      return;
    }

    if (!response.ok) {
      const message = await response.text();
      console.error(`서버 로그아웃 실패 (${response.status}):`, message);
      throw new Error(`로그아웃 실패: ${response.status}`);
    }

    console.log('서버에 로그아웃 요청 완료 (refresh 토큰 폐기)');
  } catch (error) {
    console.error('서버 로그아웃 중 에러:', error);
    // 로그아웃 실패해도 로컬 상태는 초기화하도록 하기 위해 throw하지 않음
  }
}
