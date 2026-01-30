import { StyleSheet } from 'react-native';

export const nfcExchangeStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  sheet: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#111827',
    borderRadius: 20,
    padding: 24,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  header: { gap: 8 },
  title: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  subtitle: { color: '#9CA3AF', fontSize: 14 },
  statusBox: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  statusText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#F87171' },
  
  // 에러 박스
  errorBox: {
    backgroundColor: '#7F1D1D',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#DC2626',
    padding: 12,
    gap: 8,
    marginVertical: 8,
  },
  errorTitle: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
  },
  errorMessage: {
    color: '#FECACA',
    fontSize: 13,
    lineHeight: 18,
  },
  errorHint: {
    color: '#FCA5A5',
    fontSize: 11,
    lineHeight: 14,
    marginTop: 4,
  },
  
  // 디버그 정보
  debugInfo: {
    backgroundColor: '#111827',
    borderRadius: 8,
    padding: 10,
    gap: 4,
    borderWidth: 1,
    borderColor: '#374151',
    marginVertical: 8,
  },
  debugText: {
    color: '#D1D5DB',
    fontSize: 11,
    fontFamily: 'monospace',
    lineHeight: 14,
  },
  
  hint: { color: '#6B7280', fontSize: 12, lineHeight: 16 },
  cancelButton: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  cancelText: { color: '#9CA3AF', fontSize: 16 },
});
