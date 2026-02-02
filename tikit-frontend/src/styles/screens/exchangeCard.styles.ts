// src/styles/exchangeCard.styles.ts

import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
export const CARD_WIDTH = width * 0.82;
export const CARD_HEIGHT = CARD_WIDTH * 1.58;

export const exchangeCardStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  guideContainer: {
    alignItems: 'center',
    marginTop: -10,
    marginBottom: 16,
  },
  guideBanner: {
    width: CARD_WIDTH + 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  guideBannerText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 1,
  },
  guideLine: {
    width: 2,
    height: 16,
    backgroundColor: '#A78BFA', // 연보라색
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
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 16,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 32, // 더 둥글게
    padding: 28,
    justifyContent: 'space-between',
    overflow: 'hidden',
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
    borderColor: 'rgba(255,255,255,0.3)', // 반투명 테두리
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    alignItems: 'flex-end',
  },
  logoTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
  body: {
    marginTop: 20,
  },
  nameText: {
    fontSize: 42, // 이름 엄청 크게!
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tagText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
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
    color: '#fff',
  },
  positionText: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.7)',
    paddingLeft: 30, // 아이콘 너비만큼 들여쓰기
  },
  decoBar: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    width: 50,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  shine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    zIndex: 20,
  },
});
