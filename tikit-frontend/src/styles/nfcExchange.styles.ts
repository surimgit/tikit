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
    gap: 8,
  },
  statusText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  errorText: { color: '#F87171' },
  hint: { color: '#6B7280', fontSize: 12, lineHeight: 16 },
  cancelButton: {
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  cancelText: { color: '#9CA3AF', fontSize: 16 },
});
