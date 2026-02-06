// API 기본 URL 설정
// .env 파일의 EXPO_PUBLIC_API_BASE 값을 사용합니다.
// 값이 설정되지 않은 경우(예: 로컬 개발), 배포 서버를 기본값으로 사용합니다.
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE || 'https://i14e103.p.ssafy.io:8443';

// export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';

// 개발 모드에서 설정 확인용 로그
if (__DEV__) {
  console.log('🚀 Current API_BASE_URL:', API_BASE_URL);
}
