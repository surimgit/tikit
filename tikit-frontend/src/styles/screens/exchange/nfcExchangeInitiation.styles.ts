import { StyleSheet } from 'react-native';

export const nfcExchangeInitiationStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  backButton: {
    fontSize: 16,
    color: '#1976d2',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center',
  },
  // Card Section
  cardSection: {
    marginBottom: 24,
  },
  partnerSection: {
    flex: 1,
    justifyContent: 'center',
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontWeight: '600',
  },
  cardInfo: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  cardPosition: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
  },
  cardEmail: {
    fontSize: 12,
    color: '#1976d2',
    marginTop: 4,
  },
  cardPhone: {
    fontSize: 12,
    color: '#1976d2',
    marginTop: 2,
  },
  // NFC Section
  nfcSection: {
    alignItems: 'center',
    marginVertical: 24,
  },
  nfcAnimation: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  nfcIcon: {
    fontSize: 40,
  },
  nfcText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1976d2',
    marginBottom: 4,
  },
  nfcSubtext: {
    fontSize: 13,
    color: '#999',
  },
  // Timer Section
  timerSection: {
    marginBottom: 24,
  },
  timerLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  timerValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1976d2',
    marginBottom: 8,
  },
  timerBar: {
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    overflow: 'hidden',
  },
  timerFill: {
    height: 4,
    backgroundColor: '#1976d2',
  },
  // Code Section
  codeSection: {
    marginBottom: 24,
  },
  codeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontWeight: '600',
  },
  codeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    textAlign: 'center',
    letterSpacing: 2,
  },
  // Buttons
  buttons: {
    gap: 8,
  },
  button: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    backgroundColor: '#1976d2',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  // Success Icon
  successIcon: {
    alignItems: 'center',
    marginVertical: 20,
  },
  successText: {
    fontSize: 48,
  },
});
