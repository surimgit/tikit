import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  title: { fontSize: 28, fontWeight: 'bold' },
  addButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  themeSelector: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  themeButton: {
    flex: 1,
    backgroundColor: '#1F2937',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeButtonActive: {
    borderColor: '#3B82F6',
  },
  themeText: { fontSize: 14, color: '#FFFFFF' },
  list: { flex: 1, paddingHorizontal: 20 },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    gap: 6,
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardPosition: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  cardCompany: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
});
