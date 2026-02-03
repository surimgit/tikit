// src/styles/splashScreen.styles.ts

import { StyleSheet, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const splashScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // gray-950
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backgroundGlow: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
    borderRadius: 250,
    opacity: 0.8,
  },
  content: {
    zIndex: 10,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: -100,
  },
  logoImage: {
    width: 480,
    height: 480,
  },
  textContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 4,
    marginBottom: 12,
  },
  lineContainer: {
    height: 2,
    alignSelf: 'center',
  },
  line: {
    width: '100%',
    height: '100%',
  },
});
