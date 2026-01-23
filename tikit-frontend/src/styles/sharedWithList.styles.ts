import { StyleSheet } from 'react-native';

export const sharedWithListStyles = StyleSheet.create({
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
  shareCount: { fontSize: 14 },
  list: { flex: 1, paddingHorizontal: 20 },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  userCompany: {
    fontSize: 14,
  },
  sharedDate: {
    fontSize: 12,
    marginTop: 4,
  },
  removeButton: {
    padding: 8,
  },
  removeText: {
    fontSize: 20,
  },
  deletedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  restoreButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
});
