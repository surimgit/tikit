// src/styles/signup.styles.ts
import { StyleSheet } from 'react-native';
import { colors } from '@/styles/common/theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background, // #0D0E15
    paddingHorizontal: 24,
    paddingTop: 60, // 상태바 공간 확보
  },
  
  // 1. 헤더 (뒤로가기 버튼 + 제목)
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  backButton: {
    padding: 10,
    marginLeft: -10, // 터치 영역 확보하면서 위치 조정
  },
  backText: {
    color: colors.textMain,
    fontSize: 24, // 화살표 크기
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.textMain,
    marginLeft: 10,
  },

  // 2. 입력 폼
  formContainer: {
    flex: 1,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    color: colors.textSub,
    marginBottom: 8,
    marginLeft: 4,
  },
  input: {
    backgroundColor: colors.inputBg, // #1B1D25
    borderRadius: 12,
    height: 52,
    paddingHorizontal: 16,
    color: colors.textMain,
    fontSize: 16,
    borderWidth: 1,
    borderColor: colors.inputBg, // 기본은 배경색과 동일
  },
  
  // 3. 하단 버튼
  submitButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginTop: 'auto', // 화면 맨 아래로 밀기
    marginBottom: 40,
  },
  gradient: {
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
