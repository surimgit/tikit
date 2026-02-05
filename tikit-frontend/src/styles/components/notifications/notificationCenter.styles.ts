import { StyleSheet, Platform } from 'react-native';

export const NotificationCenterStyles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.6)', // 배경 딤 처리
  },
  content: {
    height: '85%', // Bottom Sheet 높이
    backgroundColor: '#18181B', // Zinc-900 (Dark background)
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  closeButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'flex-start', // X 버튼 왼쪽 정렬
  },
  headerControls: {
    flexDirection: 'row',
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  actionButtons: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  actionText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  list: {
    flex: 1,
  },
  notifItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#27272A', // Zinc-800
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  notifTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
    marginRight: 8,
  },
  notifTime: {
    color: '#6B7280', // Zinc-500
    fontSize: 12,
    fontWeight: '400',
  },
  notifBody: {
    color: '#A1A1AA', // Zinc-400
    fontSize: 14,
    lineHeight: 20,
  },
  unreadText: {
    color: '#E4E4E7', // Zinc-200 (More clear for unread)
  },
  unreadDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginLeft: 8,
    marginTop: 6,
  },
  emptyContainer: {
    flex: 1,
    paddingTop: 100,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    color: '#71717A',
    fontSize: 16,
    marginTop: 16,
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  markAllText: {
    color: '#A78BFA',
    fontSize: 14,
    fontWeight: '600',
  },
  notifUnread: {
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
  },
});
