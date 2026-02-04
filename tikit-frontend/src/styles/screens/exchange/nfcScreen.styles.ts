// src/styles/nfcScreen.styles.ts

import { StyleSheet } from 'react-native';

export const nfcScreenStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: 'white',
  },
  step: {
    fontSize: 16,
    marginBottom: 10,
    color: 'white',
  },
  partnerCard: {
    fontSize: 16,
    marginBottom: 20,
    color: 'white',
  },
});
