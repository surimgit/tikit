import { StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export const accessPassStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },

  arrowContainer: {
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
    zIndex: 30,
  },

  arrowText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '500',
  },

  cardContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  card: {
    width: SCREEN_WIDTH - 100,
    aspectRatio: 2 / 3.5,
    maxHeight: SCREEN_HEIGHT * 0.65,
  },

  shadowLayer1: {
    position: 'absolute',
    top: 16,
    left: 0,
    right: 0,
    bottom: -16,
    backgroundColor: 'rgba(168, 178, 193, 0.2)',
    borderRadius: 32,
    transform: [{ scale: 0.95 }],
  },

  shadowLayer2: {
    position: 'absolute',
    top: 8,
    left: 0,
    right: 0,
    bottom: -8,
    backgroundColor: 'rgba(168, 178, 193, 0.3)',
    borderRadius: 32,
    transform: [{ scale: 0.98 }],
  },

  cardContent: {
    flex: 1,
    borderRadius: 32,
    padding: 32,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 20,
  },

  glossyOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.5,
  },

  bgPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },

  bgCircle1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },

  bgCircle2: {
    position: 'absolute',
    bottom: -80,
    left: -80,
    width: 256,
    height: 256,
    borderRadius: 128,
    backgroundColor: 'rgba(100, 116, 139, 0.2)',
  },

  cardTouchable: {
    flex: 1,
  },

  profileSection: {
    marginBottom: 'auto',
  },

  profilePhoto: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },

  tikitBranding: {
    position: 'absolute',
    top: 0,
    right: 0,
    alignItems: 'flex-end',
    zIndex: 10,
  },

  tikitBrandText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    opacity: 0.9,
    letterSpacing: 2,
  },

  tikitSubText: {
    fontSize: 10,
    color: '#FFFFFF',
    opacity: 0.7,
  },

  cardInfoSection: {
    marginTop: 40,
    gap: 12,
  },

  nameText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 52,
    letterSpacing: -1,
  },

  passLabel: {
    fontSize: 20,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 8,
  },

  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },

  companyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },

  positionText: {
    fontSize: 18,
    color: 'rgba(255, 255, 255, 0.95)',
    paddingLeft: 32,
  },

  accentLine: {
    width: 96,
    height: 4,
    borderRadius: 2,
    marginTop: 24,
  },

  shineEffect: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH * 0.3,
    height: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    zIndex: 20,
  },

  // Navigation
  leftArrow: {
    position: 'absolute',
    left: 16,
    top: '50%',
    transform: [{ translateY: -24 }],
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(31, 41, 55, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },

  rightArrow: {
    position: 'absolute',
    right: 16,
    top: '50%',
    transform: [{ translateY: -24 }],
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(31, 41, 55, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
  },

  dotsContainer: {
    position: 'absolute',
    bottom: 32,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    zIndex: 20,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#6B7280',
  },

  dotActive: {
    width: 24,
    backgroundColor: '#A8B2C1',
  },
});
