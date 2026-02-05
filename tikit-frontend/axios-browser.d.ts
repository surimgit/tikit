// axios browser 번들 타입 선언
// React Native에서 axios/dist/browser/axios.cjs 사용 시 타입 지원
declare module 'axios/dist/browser/axios.cjs' {
  export * from 'axios';
  export { default } from 'axios';
}
