import { StyleSheet, Platform } from 'react-native';

export const exchangeFlowStyles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#111827', // 전체 배경색 (Gray-900)
    paddingTop: Platform.OS === 'android' ? 30 : 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    zIndex: 50,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    // hover 효과를 위한 배경색 (선택사항)
    // backgroundColor: 'rgba(255,255,255,0.05)', 
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#1F2937', // Gray-800
    borderRadius: 20,
    padding: 4,
    width: 160,
    height: 40,
  },
  toggleButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
  },
  activeToggle: {
    backgroundColor: '#8B5CF6', // Violet-500 (활성 상태 배경)
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  toggleText: {
    color: '#9CA3AF', // Gray-400 (비활성 텍스트)
    fontSize: 14,
    fontWeight: '600',
  },
  activeToggleText: {
    color: '#FFFFFF', // 활성 텍스트
    fontWeight: '700',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444', // Red-500
    borderWidth: 1.5,
    borderColor: '#111827',
  },
  content: {
    flex: 1,
    // 필요하다면 배경색 지정
  }
});