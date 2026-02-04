import { StyleSheet, Platform } from 'react-native';

export const globalHeaderStyles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#000000',
<<<<<<< HEAD
    paddingTop: Platform.OS === 'android' ? 30 : 0,
    marginBottom: 12, // 헤더 밑에 여유 공간 추가
  },
  header: {
    height: 50,
=======
    paddingTop: Platform.OS === 'android' ? 10 : 0,
  },
  header: {
    height: 60,
>>>>>>> 21abe0a366c92ebbfcbff493b35eca1d563f6415
    backgroundColor: '#000000',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.25)', // 경계선 가시성 증가 (감성있는 밝기)
    zIndex: 200,
  },
  headerLeft: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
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
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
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
    width: 160, // 너비 복구
    height: 40, // 높이 복구
    marginBottom: 6, // 위치를 위로 조금 올림 (하단 경계선과 거리 확보)
=======
    borderRadius: 16,
    padding: 3,
    width: 140,
    height: 32,
>>>>>>> 21abe0a366c92ebbfcbff493b35eca1d563f6415
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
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
