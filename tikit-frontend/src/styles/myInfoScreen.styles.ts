import { StyleSheet } from 'react-native';

export function getStyles(theme: 'dark' | 'light' | 'otaku') {
  const isDark = theme === 'dark';
  const isOtaku = theme === 'otaku';
  const bgColor = isDark ? '#0B1220' : isOtaku ? '#FFF0F5' : '#F9FAFB';
  const cardColor = isDark ? '#111827' : isOtaku ? '#FFE4E1' : '#FFFFFF';
  const textColor = isDark || isOtaku ? '#FFFFFF' : '#111827';
  const accent = isDark ? '#60A5FA' : '#2563EB';

  return StyleSheet.create({
    container: { flex: 1, backgroundColor: bgColor },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 50,
      paddingHorizontal: 20,
      paddingBottom: 16,
      backgroundColor: cardColor,
      borderBottomWidth: 1,
      borderBottomColor: isDark ? '#1F2937' : '#E5E7EB',
    },
    title: { fontSize: 20, fontWeight: '700', color: textColor },
    closeButton: { paddingVertical: 6, paddingHorizontal: 10 },
    closeButtonText: { color: accent, fontSize: 14, fontWeight: '600' },
    refreshButton: { paddingVertical: 6, paddingHorizontal: 10 },
    refreshText: { color: accent, fontSize: 14, fontWeight: '600' },
    scroll: { flex: 1 },
    content: { padding: 20 },
    helper: { color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 14 },
    card: {
      backgroundColor: cardColor,
      borderRadius: 12,
      padding: 16,
      gap: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.12,
      shadowRadius: 12,
      elevation: 4,
      borderWidth: isDark ? 0 : 1,
      borderColor: isDark ? 'transparent' : '#E5E7EB',
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    label: { color: isDark ? '#9CA3AF' : '#6B7280', fontSize: 14, fontWeight: '600' },
    value: { color: textColor, fontSize: 15, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  });
}
