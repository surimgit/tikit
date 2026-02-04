import { StyleSheet } from 'react-native';

export function getStyles() {
  const bgColor = '#0B1220';
  const cardColor = '#111827';
  const textColor = '#FFFFFF';
  const accent = '#60A5FA';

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
      borderBottomColor: '#1F2937',
    },
    title: { fontSize: 20, fontWeight: '700', color: textColor },
    closeButton: { paddingVertical: 6, paddingHorizontal: 10 },
    closeButtonText: { color: accent, fontSize: 14, fontWeight: '600' },
    refreshButton: { paddingVertical: 6, paddingHorizontal: 10 },
    refreshText: { color: accent, fontSize: 14, fontWeight: '600' },
    scroll: { flex: 1 },
    content: { padding: 20 },
    helper: { color: '#9CA3AF', fontSize: 14 },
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
      borderWidth: 0,
      borderColor: 'transparent',
    },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    label: { color: '#9CA3AF', fontSize: 14, fontWeight: '600' },
    value: { color: textColor, fontSize: 15, fontWeight: '600', maxWidth: '60%', textAlign: 'right' },
  });
}
