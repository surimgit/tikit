import { StyleSheet } from 'react-native';

export const cardTimelineStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: { padding: 8 },
  backText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold' },
  cardInfo: {
    padding: 20,
    gap: 4,
  },
  cardName: { fontSize: 20, fontWeight: '600' },
  historyCount: { fontSize: 14 },
  timeline: {
    flex: 1,
    paddingHorizontal: 20,
  },
  timelineItem: {
    position: 'relative',
    paddingLeft: 40,
    paddingBottom: 24,
  },
  timelineDot: {
    position: 'absolute',
    left: 0,
    top: 8,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3B82F6',
    zIndex: 2,
  },
  timelineLine: {
    position: 'absolute',
    left: 5.5,
    top: 20,
    bottom: 0,
    width: 1,
    backgroundColor: '#374151',
  },
  entryCard: {
    borderRadius: 12,
    padding: 16,
    gap: 12,
  },
  entryDate: {
    fontSize: 12,
    fontWeight: '600',
  },
  change: {
    gap: 4,
  },
  changeField: {
    fontSize: 14,
    fontWeight: '600',
  },
  oldValue: {
    fontSize: 14,
    textDecorationLine: 'line-through',
  },
  arrow: {
    fontSize: 12,
  },
  newValue: {
    fontSize: 14,
    fontWeight: '500',
  },
});
