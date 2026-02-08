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
  },
  slotWrapper: {
    position: 'absolute',
    top: -40,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 20,
    pointerEvents: 'none',
  },
  slotPocket: {
    width: CARD_WIDTH + 14,
    height: 120,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    borderWidth: 1.5,
    borderColor: 'rgba(87,93,110,0.7)',
    borderTopWidth: 0,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 24,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  slotLabelRow: {
    alignItems: 'center',
  },
  slotLabel: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    shadowColor: '#0F1116',
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 16,
  },
  card: {
    flex: 1,
    borderRadius: 32,
    padding: 28,
    justifyContent: 'space-between',
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoIconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#fff',
  },
  shine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 200,
    zIndex: 20,
  },
});
