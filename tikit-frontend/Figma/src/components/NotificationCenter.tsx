import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { Notification } from '../types';

interface NotificationCenterProps {
  notifications: Notification[];
  onClose: () => void;
  onNotificationClick: (notification: Notification) => void;
  onMarkAsRead: (id: string) => void;
  onMarkAllAsRead: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function NotificationCenter({
  notifications,
  onClose,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  theme = 'dark',
}: NotificationCenterProps) {
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const isDark = theme === 'dark';

  return (
    <Modal visible={true} animationType="slide" transparent>
      <View style={styles.container}>
        <View style={[styles.content, { backgroundColor: isDark ? '#111827' : '#F9FAFB' }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>
              알림 {unreadCount > 0 && `(${unreadCount})`}
            </Text>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={onMarkAllAsRead}>
                <Text style={styles.markAllText}>모두 읽음</Text>
              </TouchableOpacity>
            )}
          </View>

          <ScrollView style={styles.list}>
            {notifications.map((notif) => (
              <TouchableOpacity
                key={notif.id}
                style={[
                  styles.notif,
                  { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' },
                  !notif.isRead && styles.notifUnread,
                ]}
                onPress={() => {
                  onNotificationClick(notif);
                  if (!notif.isRead) onMarkAsRead(notif.id);
                }}
              >
                {!notif.isRead && <View style={styles.unreadDot} />}
                <Text style={[styles.notifTitle, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                  {notif.title}
                </Text>
                <Text style={[styles.notifMessage, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                  {notif.message}
                </Text>
                <Text style={[styles.notifTime, { color: isDark ? '#6B7280' : '#9CA3AF' }]}>
                  {formatTime(notif.timestamp)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return '방금 전';
  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  return `${days}일 전`;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  content: {
    height: '80%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#374151',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { color: '#FFFFFF', fontSize: 20 },
  title: { fontSize: 18, fontWeight: 'bold' },
  markAllText: { color: '#3B82F6', fontSize: 14, fontWeight: '600' },
  list: { flex: 1, padding: 16 },
  notif: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    position: 'relative',
  },
  notifUnread: {
    borderLeftWidth: 3,
    borderLeftColor: '#3B82F6',
  },
  unreadDot: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
  },
  notifTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  notifMessage: {
    fontSize: 14,
    marginBottom: 8,
  },
  notifTime: {
    fontSize: 12,
  },
});
