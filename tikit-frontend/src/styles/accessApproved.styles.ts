// src/styles/accessApproved.styles.ts

import { StyleSheet } from 'react-native';

export const accessApprovedStyles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#030712', // gray-950
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  particleContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB', // 출입증 은색
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    zIndex: 10,
  },
  iconWrapper: {
    marginBottom: 48,
    alignItems: 'center',
    justifyContent: 'center',
    width: 112,
    height: 112,
  },
  glow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#9CA3AF', // 출입증 은색
    borderRadius: 9999,
  },
  circle: {
    width: 112,
    height: 112,
    backgroundColor: '#9CA3AF', // 출입증 은색
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32, // Adjusted for mobile (web 5xl is too big)
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#9ca3af', // gray-400
    fontWeight: '500',
    textAlign: 'center',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4b5563', // gray-600
    marginHorizontal: 3,
  },
});
