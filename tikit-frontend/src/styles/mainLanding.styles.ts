import { StyleSheet, Dimensions } from 'react-native';
import { colors } from './theme'; // 👈 방금 만든 테마 불러오기

const { width } = Dimensions.get('window');

export const styles = StyleSheet.create({
  // 1. 전체 화면 (검은색 배경)
  container: {
    flex: 1,
    backgroundColor: colors.background, // #0D0E15
    paddingHorizontal: 24,
    justifyContent: 'center',
  },

  // 2. 로고 영역
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoImage: {
    width: 360,
    height: 360,
    marginBottom: -120,
  },
  logoText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.textMain,
    letterSpacing: 2,
    marginTop: 0,
  },
  subTitle: {
    fontSize: 16,
    color: colors.textSub,
    marginTop: 8,
  },

  // 3. 입력창 (ID/PW)
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: colors.textSub,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: colors.inputBg,
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    color: colors.textMain, // 글자색 흰색
    fontSize: 16,
  },

  // 4. 로그인 버튼 (그라데이션용 컨테이너)
  loginButton: {
    borderRadius: 12,
    overflow: 'hidden', // 그라데이션이 둥근 모서리를 넘지 않게
    marginTop: 20,
    marginBottom: 40,
  },
  gradient: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },

  // 5. 소셜 로그인 & 하단 링크
  socialContainer: {
    gap: 12,
  },
  socialBtn: {
    height: 52,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  kakaoBtn: { backgroundColor: colors.kakao },
  googleBtn: { backgroundColor: colors.google },
  
  socialText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000', // 소셜 버튼 글씨는 검정
  },

  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 30,
    gap: 20,
  },
  linkText: {
    color: colors.textSub,
    fontSize: 14,
  },
});