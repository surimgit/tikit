// src/styles/accessPassScreen.styles.ts

import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
export const CARD_WIDTH = width * 0.85;
export const CARD_HEIGHT = CARD_WIDTH * 1.58;

export const accessPassScreenStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  guideContainer: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  guideLine: {
    width: 2,
    height: 16,
    backgroundColor: '#9CA3AF',
    borderRadius: 1,
  },
  guideText: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '500',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // 그림자 효과 (은색 톤)
    shadowColor: '#9CA3AF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 32, // 더 둥글게
    padding: 28,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: 'rgba(55, 65, 81, 0.3)', // 반투명 테두리
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    alignItems: 'flex-end',
  },
  logoTitle: {
    color: '#1F2937',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoSub: {
    color: '#6B7280',
    fontSize: 11,
  },
  body: {
    marginTop: 20,
  },
  nameText: {
    fontSize: 42, // 이름 엄청 크게!
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    color: '#4B5563',
  },
  footer: {
    marginBottom: 30,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  companyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1F2937',
  },
  positionText: {
    fontSize: 17,
    color: '#4B5563',
    paddingLeft: 30, // 아이콘 너비만큼 들여쓰기
  },
  decoBar: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    width: 50,
    height: 4,
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 2,
  },
});
