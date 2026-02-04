// src/styles/sidebarMenu.styles.ts

import { StyleSheet, Dimensions, Platform } from 'react-native';

const { width } = Dimensions.get('window');
// width가 undefined/null인 경우를 대비해 기본값(360) 설정
const SAFE_WIDTH = typeof width === 'number' && !isNaN(width) ? width : 360;
export const SIDEBAR_WIDTH = SAFE_WIDTH * 0.72;

export const sidebarMenuStyles = StyleSheet.create({
  overlayContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center', // 세로 중앙 정렬 추가
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000',
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    height: '92%', // 높이 축소
    backgroundColor: '#0F172A',
    borderTopRightRadius: 24, // 둥근 모서리 추가
    borderBottomRightRadius: 24, // 둥근 모서리 추가
    borderRightWidth: 1,
    borderRightColor: '#1F2937',
    overflow: 'hidden', // 자식 요소가 둥근 모서리를 넘지 않도록
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: 20, // 패딩 축소 (24 -> 20)
  },
  profileSection: {
    marginBottom: 20, // 마진 축소 (30 -> 20)
    marginTop: Platform.OS === 'android' ? 20 : 10, // 상단 마진 조정
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarContainer: {
    position: 'relative',
    width: 50, // 크기 축소 (56 -> 50)
    height: 50, // 크기 축소 (56 -> 50)
    borderRadius: 25,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12, // 크기 축소
    height: 12, // 크기 축소
    borderRadius: 6,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#0F172A',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#9CA3AF',
    fontSize: 13,
  },
  topIcons: {
    gap: 12, // 간격 축소
    alignItems: 'flex-end',
  },
  iconButton: {
    padding: 4,
  },
  scanButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14, // 패딩 축소 (16 -> 14)
    borderRadius: 16,
    marginBottom: 24, // 마진 대폭 축소 (40 -> 24)
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  scanContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  scanIconBox: {
    width: 36, // 크기 축소 (40 -> 36)
    height: 36, // 크기 축소 (40 -> 36)
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanTitle: {
    color: '#fff',
    fontSize: 15, // 폰트 축소 (16 -> 15)
    fontWeight: 'bold',
  },
  scanSubtitle: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 11,
  },
  menuContainer: {
    gap: 4, // 메뉴 간격 축소 (8 -> 4)
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12, // 수직 패딩 축소 (16 -> 12)
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, // 간격 축소 (16 -> 12)
  },
  menuIconBox: {
    width: 36, // 크기 축소 (40 -> 36)
    height: 36, // 크기 축소 (40 -> 36)
    borderRadius: 10,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuLabel: {
    color: '#F3F4F6',
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },
  menuSubLabel: {
    color: '#6B7280',
    fontSize: 12,
  },
  footer: {
    marginTop: 24, // 마진 대폭 축소 (40 -> 24)
    borderTopWidth: 1,
    borderTopColor: '#1E293B',
    paddingTop: 16, // 패딩 축소 (24 -> 16)
    alignItems: 'center',
  },
  logoutButton: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 14, // 패딩 축소 (16 -> 14)
    backgroundColor: '#1E293B',
    borderRadius: 12,
    gap: 8,
    marginBottom: 12, // 마진 축소 (16 -> 12)
  },
  logoutText: {
    color: '#D1D5DB',
    fontSize: 14,
    fontWeight: '600',
  },
  versionText: {
    color: '#4B5563',
    fontSize: 11,
  },
});
