// src/styles/contactsList.styles.ts

import { StyleSheet } from 'react-native';

export const contactsListStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 20,
    backgroundColor: '#000000',
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  title: {
<<<<<<< HEAD
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
=======
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
<<<<<<< HEAD
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
=======
    marginTop: 14,
    marginBottom: 16,
    gap: 10,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
    borderRadius: 20,
    backgroundColor: '#2D2833',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#7C3AED',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2D2833',
    borderRadius: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
  },
  stats: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
<<<<<<< HEAD
    gap: 10,
  },
  statItem: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#2D2833',
    borderRadius: 10,
  },
  statLabel: {
    fontSize: 11,
=======
    gap: 20,
  },
  statItem: {
    paddingVertical: 4,
  },
  statLabel: {
    fontSize: 12,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
    color: '#9CA3AF',
    marginBottom: 2,
  },
  statValue: {
<<<<<<< HEAD
    fontSize: 18,
=======
    fontSize: 22,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
    fontWeight: '700',
    color: '#FFFFFF',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
<<<<<<< HEAD
=======
    paddingBottom: 80,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#2D2833',
    borderRadius: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardPosition: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 6,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 6,
  },
  cardLocation: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 6,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#3B3547',
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#A78BFA',
  },
  trashButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  restoreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#10B98120',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permanentDeleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EF444420',
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Missing styles added
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
    marginLeft: 'auto', // Push to right
  },
  iconButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#2D2833',
  },
  iconText: {
    fontSize: 16, // Emoji size
  },
  deleteButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#EF444420',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 14,
    color: '#EF4444',
  },
  restoreText: {
    fontSize: 14,
    color: '#10B981',
  },
  permanentDeleteText: {
    fontSize: 14,
    color: '#EF4444',
  },
});
