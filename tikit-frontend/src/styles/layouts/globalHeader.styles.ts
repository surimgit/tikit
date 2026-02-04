import { StyleSheet, Platform } from 'react-native';

export const globalHeaderStyles = StyleSheet.create({
  safeArea: {
<<<<<<< HEAD
    backgroundColor: '#111827',
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    height: 56,
    backgroundColor: '#111827',
=======
    backgroundColor: '#000000',
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
  header: {
    height: 60,
    backgroundColor: '#000000',
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    zIndex: 200,
  },
  headerLeft: {
<<<<<<< HEAD
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
=======
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  headerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
  },
  headerRight: {
<<<<<<< HEAD
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
=======
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: '#EF4444',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#1F2937',
<<<<<<< HEAD
    borderRadius: 20,
    padding: 4,
    width: 160,
    height: 40,
=======
    borderRadius: 16,
    padding: 3,
    width: 140,
    height: 32,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
<<<<<<< HEAD
    borderRadius: 16,
=======
    borderRadius: 13,
>>>>>>> 1847d698df99eea6849b079eb748805d35af6aab
  },
  activeToggleCard: {
    backgroundColor: '#8B5CF6',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  activeTogglePass: {
    backgroundColor: '#E5E7EB',
    shadowColor: '#D1D5DB',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleText: {
    color: '#9CA3AF',
    fontSize: 14,
    fontWeight: '600',
  },
  activeToggleText: {
    color: '#FFFFFF',
  },
  activeToggleTextPass: {
    color: '#1F2937',
  },
});
