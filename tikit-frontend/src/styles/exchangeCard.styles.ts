import { Dimensions, StyleSheet } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_ASPECT_RATIO = 2 / 3.5;
const CARD_WIDTH = SCREEN_WIDTH * 0.8;
const CARD_HEIGHT = CARD_WIDTH / CARD_ASPECT_RATIO;

export const exchangeCardStyles = StyleSheet.create({
  // ** 최상단 컨테이너 **
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100, // 하단 인디케이터 공간 확보
  },
  
  // ** '위로 올려서 교환' 프롬프트 **
  swipeUpPromptContainer: {
    position: 'absolute',
    top: '15%',
    alignItems: 'center',
    gap: 12,
    zIndex: 30,
  },
  swipeUpIconContainer: {
    // 애니메이션은 컴포넌트에서 직접 제어
  },
  swipeUpText: {
    color: '#D1D5DB', // text-gray-300
    fontSize: 14,
    fontWeight: '500',
  },

  // ** 카드와 네비게이션을 감싸는 컨테이너 **
  cardArea: {
    width: '100%',
    height: CARD_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ** 3D 카드 컨테이너 **
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // perspective-1000 효과는 React Native에서 직접 지원하지 않음
    // 그림자와 레이어로 3D 느낌을 연출
  },

  // ** 그림자 레이어 **
  shadowLayer1: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(139, 92, 246, 0.2)', // from-violet-500/20
    borderRadius: 32,
    transform: [{ scale: 0.95 }, { translateY: 16 }],
    // blur-2xl 효과는 네이티브에서 직접 지원하지 않으므로 투명도로 대체
  },
  shadowLayer2: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(124, 58, 237, 0.3)', // from-violet-600/30
    borderRadius: 32,
    transform: [{ scale: 0.98 }, { translateY: 8 }],
     // blur-xl 효과
  },

  // ** 메인 카드 **
  card: {
    width: '100%',
    height: '100%',
    borderRadius: 32,
    padding: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },

  // ** 카드 내부 디자인 요소 **
  glossyOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.15)', // from-white/20
  },
  backgroundPattern1: {
    position: 'absolute',
    top: -60,
    right: -60,
    width: 200,
    height: 200,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 100,
  },
  backgroundPattern2: {
    position: 'absolute',
    bottom: -50,
    left: -50,
    width: 180,
    height: 180,
    backgroundColor: 'rgba(196, 181, 253, 0.1)', // purple-300
    borderRadius: 90,
  },

  // ** 카드 콘텐츠 **
  profileSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 'auto',
    zIndex: 10,
  },
  profilePhoto: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  branding: {
    alignItems: 'flex-end',
  },
  brandName: {
    color: '#FFF',
    opacity: 0.9,
    fontWeight: 'bold',
    fontSize: 14,
    letterSpacing: 1,
  },
  brandSub: {
    color: '#FFF',
    opacity: 0.7,
    fontSize: 10,
  },
  contentSection: {
    zIndex: 10,
  },
  name: {
    fontSize: 40,
    fontWeight: 'bold',
    color: '#FFF',
    lineHeight: 48,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  hashtags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  tag: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '500',
  },
  infoSection: {
    marginTop: 20,
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 20,
    color: '#FFF',
    fontWeight: '600',
  },
  infoSubText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.95)',
    paddingLeft: 44, // 아이콘 너비 + gap
  },
  bottomAccent: {
    marginTop: 'auto',
    paddingTop: 32,
    zIndex: 10,
  },
  accentLine: {
    width: 96,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderRadius: 2,
  },
  
  // ** 좌우 네비게이션 **
  navButton: {
    position: 'absolute',
    top: '50%',
    marginTop: -24, // 버튼 높이의 절반
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(31, 41, 55, 0.8)', // bg-gray-800/80
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },
  leftNav: {
    left: 16,
  },
  rightNav: {
    right: 16,
  },

  // ** 하단 인디케이터 **
  indicatorContainer: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    gap: 8,
    zIndex: 20,
  },
  indicatorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4B5563', // bg-gray-600
  },
  indicatorDotActive: {
    width: 24,
    backgroundColor: '#8B5CF6', // bg-violet-500
  },
});
