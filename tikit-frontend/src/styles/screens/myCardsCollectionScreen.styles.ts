// src/styles/myCardsCollectionScreen.styles.ts

import { StyleSheet, Dimensions } from 'react-native';

// 화면 너비에 맞춰 카드 크기 계산 (여백 제외)
const { width } = Dimensions.get('window');
export const CARD_GAP = 16;
export const CARD_WIDTH = (width - (CARD_GAP * 3)) / 2; // (화면너비 - 여백3개) / 2
export const CARD_HEIGHT = CARD_WIDTH * 1.85; // 피그마처럼 세로로 길게

export const myCardsCollectionScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // 검정색 배경 (교환 페이지와 동일)
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  listContent: {
    padding: CARD_GAP,
    paddingBottom: 100, // 하단 탭바 가리지 않게 여백
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    // 그림자
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  cardGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  // 카드 내부 스타일
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    gap: 6,
  },
  cardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  cardPosition: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  // 추가 버튼 스타일
  addButton: {
    backgroundColor: '#1F2937', // Gray-800
    borderWidth: 2,
    borderColor: '#374151', // Gray-700
    borderStyle: 'dashed', // 점선 테두리
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  addIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: '#9CA3AF', // Gray-400
    fontSize: 14,
    fontWeight: '600',
  },
});
