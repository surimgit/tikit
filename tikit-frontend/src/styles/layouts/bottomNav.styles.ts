// src/styles/bottomNav.styles.ts

import { StyleSheet, Platform } from 'react-native';

export const bottomNavStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: Platform.OS === 'ios' ? 70 : 68, // 화면과 겹치지 않게 살짝 띄운 채로 배경은 끝까지
    borderTopWidth: 1,
    borderTopColor: '#1F2937', // 아주 희미한 경계선
    elevation: 20, // 안드로이드 그림자
    shadowColor: '#000000', // iOS 그림자
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 100,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: Platform.OS === 'ios' ? 18 : 10,
    paddingHorizontal: 10,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapper: {
    padding: 6,
    borderRadius: 16,
    marginBottom: 0,
  },
  activeIconWrapper: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)', // 선택됐을 때 은은한 배경광
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  glowEffect: {
    // 텍스트/아이콘 발광 효과 (선택 사항)
    textShadowColor: 'rgba(167, 139, 250, 0.5)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 8,
  }
});
