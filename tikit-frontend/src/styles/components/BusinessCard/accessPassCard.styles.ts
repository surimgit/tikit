// src/styles/accessPassCard.styles.ts

import { StyleSheet, Dimensions } from 'react-native';

const { width } = Dimensions.get('window');
export const CARD_WIDTH = width * 0.88;
export const CARD_HEIGHT = CARD_WIDTH * 1.58;

export const accessPassCardStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 60,
    paddingBottom: 60,
  },
  slotWrapper: {
    position: 'absolute',
    top: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 5,
    pointerEvents: 'none',
  },
  slotPocket: {
    width: CARD_WIDTH + 14,
    height: 110,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: 'rgba(255,255,255,0.35)',
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 18,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  slotLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  slotLabel: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 3,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    shadowColor: '#9CA3AF',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 24,
    elevation: 12,
  },
  card: {
    flex: 1,
    borderRadius: 32,
    padding: 32,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  cardTexture: {
    ...StyleSheet.absoluteFillObject,
  },
  bgCircleTop: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  bgCircleBottom: {
    position: 'absolute',
    bottom: -80,
    left: -60,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  logoBadge: {
    alignItems: 'flex-end',
    marginTop: 40,
  },
  logoImage: {
    width: 180,
    height: 120,
    resizeMode: 'contain',
    opacity: 0.5,
    alignSelf: 'flex-start',
  },
  logoTitle: {
    color: '#111827',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
  },
  logoSub: {
    color: 'rgba(17,24,39,0.7)',
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 1.2,
  },
  body: {
    marginTop: 40,
  },
  nameText: {
    fontSize: 54,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 12,
    letterSpacing: -1.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
  },
  companyText: {
    fontSize: 20,
    fontWeight: '600',
    color: 'rgba(17,24,39,0.75)',
  },
  positionText: {
    fontSize: 20,
    color: '#111827',
    fontWeight: '600',
    marginRight: 12,
  },
  metaDivider: {
    width: 1.5,
    height: 18,
    backgroundColor: 'rgba(17,24,39,0.25)',
    marginRight: 12,
  },
  infoSection: {
    paddingTop: 28,
    borderTopWidth: 1,
    borderTopColor: 'rgba(17,24,39,0.1)',
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#111827',
    fontWeight: '600',
  },
  accessRow: {
    marginTop: 4,
  },
  footerBar: {
    marginTop: 24,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(17,24,39,0.1)',
  },
  footerLabel: {
    fontSize: 12,
    letterSpacing: 4,
    color: 'rgba(17,24,39,0.45)',
    fontWeight: '700',
  },
  watermark: {
    position: 'absolute',
    bottom: -30,
    right: -20,
    transform: [{ rotate: '-15deg' }],
  },
  shine: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 100,
  },
});
