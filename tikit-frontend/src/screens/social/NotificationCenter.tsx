import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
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

  // 안전한 배열 처리
  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = safeNotifications.filter(n => n && !n.isRead).length;

  // 알림 타입에 따른 아이콘 및 색상 결정 함수
  const getNotificationStyle = (title: string = '', body: string = '') => {
    const text = (title + body).toLowerCase();

    if (text.includes('수정') || text.includes('변경') || text.includes('업데이트')) {
      return { icon: 'refresh-cw', color: '#10B981', bg: 'rgba(16, 185, 129, 0.2)' }; // Green
    }
    if (text.includes('명함') && (text.includes('받았') || text.includes('교환'))) {
      return { icon: 'user', color: '#8B5CF6', bg: 'rgba(139, 92, 246, 0.2)' }; // Purple
    }
    if (text.includes('방명록') || text.includes('메시지') || text.includes('연락')) {
      return { icon: 'star', color: '#EC4899', bg: 'rgba(236, 72, 153, 0.2)' }; // Pink
    }
    return { icon: 'bell', color: '#6B7280', bg: 'rgba(107, 114, 128, 0.2)' }; // Default Gray
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Header Section */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Feather name="x" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <View style={styles.headerControls}>
            {/* 여백용 또는 추가 버튼용 */}
          </View>
        </View>

        <View style={styles.titleContainer}>
          <Text style={styles.title}>전체</Text>
          <View style={styles.actionButtons}>
            {unreadCount > 0 && (
              <TouchableOpacity onPress={onMarkAllAsRead}>
                <Text style={styles.actionText}>모두 읽음</Text>
              </TouchableOpacity>
            )}
            {safeNotifications.length > 0 && onDeleteAll && (
              <TouchableOpacity onPress={onDeleteAll} style={{ marginLeft: 12 }}>
                <Text style={[styles.actionText, { color: '#EF4444' }]}>전체 삭제</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 40 }}>
          {safeNotifications.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Feather name="bell-off" size={48} color="#4B5563" />
              <Text style={styles.emptyText}>새로운 알림이 없습니다.</Text>
            </View>
          ) : (
            safeNotifications.map((notif) => {
              const { icon, color, bg } = getNotificationStyle(notif.title, notif.body || notif.message);
              // icon string을 FeatherIconName으로 캐스팅하거나 any로 처리
              const iconName: any = icon;

              return (
                <TouchableOpacity
                  key={notif.notificationId || notif.id}
                  style={styles.notifItem}
                  onPress={() => {
                    onNotificationClick(notif);
                    if (!notif.isRead) onMarkAsRead(notif.notificationId || notif.id);
                  }}
                >
                  {/* Icon Area */}
                  <View style={[styles.iconContainer, { backgroundColor: bg }]}>
                    <Feather name={iconName} size={20} color={color} />
                  </View>

                  {/* Text Area */}
                  <View style={styles.textContainer}>
                    <View style={styles.titleRow}>
                      <Text style={styles.notifTitle} numberOfLines={1}>
                        {notif.title}
                      </Text>
                      <Text style={styles.notifTime}>
                        {formatTime(notif.createdAt || notif.timestamp)}
                      </Text>
                    </View>
                    <Text style={[styles.notifBody, !notif.isRead && styles.unreadText]} numberOfLines={2}>
                      {notif.body || notif.message}
                    </Text>
                  </View>

                  {/* Unread Indicator (Optional red dot if strictly needed, but design implies bold/color change) */}
                  {!notif.isRead && <View style={styles.unreadDot} />}
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      </View>
    </View>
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
