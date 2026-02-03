import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { NotificationCenterStyles as styles } from '@/styles/components/notifications/notificationCenter.styles';

interface NotificationCenterProps {
  notifications: any[];
  onClose: () => void;
  onNotificationClick: (notification: any) => void;
  onMarkAsRead: (id: number) => void;
  onMarkAllAsRead: () => void | Promise<void>;
  onDeleteAll?: () => void | Promise<void>;
}

export function NotificationCenter({
  notifications,
  onClose,
  onNotificationClick,
  onMarkAsRead,
  onMarkAllAsRead,
  onDeleteAll,
}: NotificationCenterProps) {
  console.log('[NotificationCenter] 렌더링됨');
  console.log('[NotificationCenter] notifications:', notifications);
  
  // 안전한 배열 처리
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  console.log('[NotificationCenter] safeNotifications 개수:', safeNotifications.length);
  
  const unreadCount = safeNotifications.filter(n => n && !n.isRead).length;

  return (
    <Modal visible={true} animationType="slide" transparent>
      <View style={styles.container}>
        <View style={[styles.content, { backgroundColor: '#111827' }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeText}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.title, { color: '#FFFFFF' }]}>
              알림 {unreadCount > 0 && `(${unreadCount})`}
            </Text>
            <View style={{ flexDirection: 'row', gap: 16 }}>
              {unreadCount > 0 && (
                <TouchableOpacity onPress={onMarkAllAsRead}>
                  <Text style={styles.markAllText}>모두 읽음</Text>
                </TouchableOpacity>
              )}
              {onDeleteAll && (
                <TouchableOpacity onPress={onDeleteAll}>
                  <Text style={[styles.markAllText, { color: '#EF4444' }]}>전체 삭제</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <ScrollView style={styles.list}>
            {safeNotifications.length === 0 ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>🔔</Text>
                <Text style={styles.emptyText}>알림이 없습니다</Text>
                <Text style={styles.emptySubText}>새로운 알림이 도착하면 여기에 표시됩니다</Text>
              </View>
            ) : (
              safeNotifications.map((notif) => (
                <TouchableOpacity
                  key={notif.notificationId || notif.id}
                  style={[
                    styles.notif,
                    { backgroundColor: '#1F2937' },
                    !notif.isRead && styles.notifUnread,
                  ]}
                  onPress={() => {
                    onNotificationClick(notif);
                    if (!notif.isRead) onMarkAsRead(notif.notificationId || notif.id);
                  }}
                >
                  {!notif.isRead && <View style={styles.unreadDot} />}
                  <Text style={[styles.notifTitle, { color: '#FFFFFF' }]}>
                    {notif.title}
                  </Text>
                  <Text style={[styles.notifMessage, { color: '#9CA3AF' }]}>
                    {notif.body || notif.message}
                  </Text>
                  <Text style={[styles.notifTime, { color: '#6B7280' }]}>
                    {formatTime(notif.createdAt || notif.timestamp)}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function formatTime(dateInput: Date | string | undefined): string {
  if (!dateInput) return '';
  
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (isNaN(date.getTime())) return '';
  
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

