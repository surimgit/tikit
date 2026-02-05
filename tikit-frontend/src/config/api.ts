// API 기본 URL 설정
// .env 파일의 EXPO_PUBLIC_API_BASE 값을 사용합니다.
// 값이 없으면 개발 편의를 위해 로컬 주소(localhost)를 fallback으로 사용합니다.

 export const API_BASE_URL =  'http://10.0.2.2:8080';
// export const API_BASE_URL =  'https://i14e103.p.ssafy.io:8443';
// process.env.EXPO_PUBLIC_API_BASE ||
// 개발 모드에서 설정 확인용 로그
if (__DEV__) {
  console.log('🚀 Current API_BASE_URL:', API_BASE_URL);
}
