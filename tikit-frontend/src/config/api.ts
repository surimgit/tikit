// API 기본 URL 설정
// .env 파일의 EXPO_PUBLIC_API_BASE 값을 사용합니다.
// 값이 없으면 개발 편의를 위해 로컬 주소(localhost)를 fallback으로 잡을 수도 있지만,
// 명시적인 설정을 위해 비워두거나 경고를 띄우는 것이 좋습니다.
<<<<<<< HEAD
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE || 'https://i14e103.p.ssafy.io:8443';
=======
export const API_BASE_URL = 'https://i14e103.p.ssafy.io:8443';
// export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE || 'http://10.0.2.2:8080';
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
// export const API_BASE_URL = 'http://10.0.2.2:8080';

// 개발 모드에서 설정 확인용 로그
if (__DEV__) {
  console.log('🚀 Current API_BASE_URL:', API_BASE_URL);
}
