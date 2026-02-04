import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Modal, RefreshControl } from 'react-native';
import { 
  getNotifications, 
  getNotificationDetail, 
  markAllNotificationsAsRead, 
  deleteAllNotifications 
} from '@/services/notification';
import { isSuccess } from '@/utils/http';
import type { NotificationItem, NotificationDetailResponse } from '@/types/notification';
import { NotificationCenterStyles as styles } from '@/styles/components/notifications/notificationCenter.styles';

interface NotificationPageProps {
  accessToken: string | null;
  onClose: () => void;
  onNotificationClick?: (notification: NotificationItem) => void;
}

export function NotificationPage({
  accessToken,
  onClose,
  onNotificationClick,
}: NotificationPageProps) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<NotificationDetailResponse | null>(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async (isRefresh = false) => {
    if (!accessToken) return;

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getNotifications(accessToken, { page: 0, size: 50 });

      if (isSuccess(response)) {
        setNotifications(response.data.items);
        setUnreadCount(response.data.unreadCount);
      } else {
        console.error('알림 조회 실패:', response.message);
      }
    } catch (error) {
      console.error('알림 조회 실패:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleNotificationClick = async (notif: NotificationItem) => {
    if (!accessToken) return;

    try {
      const response = await getNotificationDetail(accessToken, notif.notificationId);
      
      if (isSuccess(response)) {
        setSelectedDetail(response.data);
        
        if (onNotificationClick) {
          onNotificationClick(notif);
        }

        // 읽지 않은 알림이면 목록 갱신 (읽음 처리는 서버에서 자동으로 됨)
        if (!notif.isRead) {
          await loadNotifications();
        }
      } else {
        console.error('알림 상세 조회 실패:', response.message);
      }
    } catch (error) {
      console.error('알림 상세 조회 실패:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    if (!accessToken) return;

    try {
      const response = await markAllNotificationsAsRead(accessToken, {});
      
      if (isSuccess(response)) {
        console.log('모든 알림 읽음 처리 완료');
        await loadNotifications();
      } else {
        console.error('모두 읽음 처리 실패:', response.message);
      }
    } catch (error) {
      console.error('모두 읽음 처리 실패:', error);
    }
  };

  const handleDeleteAll = async () => {
    if (!accessToken) return;

    try {
      const now = new Date().toISOString();
      const response = await deleteAllNotifications(accessToken, now);
      
      if (isSuccess(response)) {
        console.log('모든 알림 삭제 완료');
        await loadNotifications();
      } else {
        console.error('전체 삭제 실패:', response.message);
      }
    } catch (error) {
      console.error('전체 삭제 실패:', error);
    }
  };

  if (loading) {
    return (
      <Modal visible={true} animationType="slide" transparent>
        <View style={styles.container}>
          <View style={[styles.content, { backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }]}>
            <ActivityIndicator size="large" color="#3B82F6" />
          </View>
        </View>
      </Modal>
    );
  }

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
                <TouchableOpacity onPress={handleMarkAllAsRead}>
                  <Text style={styles.markAllText}>모두 읽음</Text>
                </TouchableOpacity>
              )}
              {notifications.length > 0 && (
                <TouchableOpacity onPress={handleDeleteAll}>
                  <Text style={[styles.markAllText, { color: '#EF4444' }]}>전체 삭제</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <ScrollView 
            style={styles.list}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={() => loadNotifications(true)} />
            }
          >
            {notifications.length === 0 ? (
              <View style={{ padding: 40, alignItems: 'center' }}>
                <Text style={{ color: '#9CA3AF', fontSize: 16 }}>알림이 없습니다</Text>
              </View>
            ) : (
              notifications.map((notif) => (
                <TouchableOpacity
                  key={notif.notificationId}
                  style={[
                    styles.notif,
                    { backgroundColor: '#1F2937' },
                    !notif.isRead && styles.notifUnread,
                  ]}
                  onPress={() => handleNotificationClick(notif)}
                >
                  {!notif.isRead && <View style={styles.unreadDot} />}
                  <Text style={[styles.notifTitle, { color: '#FFFFFF' }]}>
                    {notif.title}
                  </Text>
                  <Text style={[styles.notifMessage, { color: '#9CA3AF' }]} numberOfLines={2}>
                    {notif.body || ''}
                  </Text>
                  <Text style={[styles.notifTime, { color: '#6B7280' }]}>
                    {formatTime(notif.createdAt)}
                  </Text>
                </TouchableOpacity>
              ))
            )}
          </ScrollView>
        </View>
      </View>

      {selectedDetail && (
        <Modal visible={true} animationType="fade" transparent>
          <View style={styles.container}>
            <View style={[styles.content, { backgroundColor: '#111827', padding: 20 }]}>
              <View style={styles.header}>
                <TouchableOpacity onPress={() => setSelectedDetail(null)} style={styles.closeButton}>
                  <Text style={styles.closeText}>←</Text>
                </TouchableOpacity>
                <Text style={[styles.title, { color: '#FFFFFF' }]}>알림 상세</Text>
                <View style={{ width: 40 }} />
              </View>
              <ScrollView style={{ flex: 1, marginTop: 20 }}>
                <Text style={{ color: '#FFFFFF', fontSize: 20, fontWeight: 'bold', marginBottom: 12 }}>
                  {selectedDetail.title}
                </Text>
                <Text style={{ color: '#9CA3AF', fontSize: 16, lineHeight: 24, marginBottom: 20 }}>
                  {selectedDetail.body}
                </Text>
                <Text style={{ color: '#6B7280', fontSize: 14 }}>
                  {formatTime(selectedDetail.createdAt)}
                </Text>
                {selectedDetail.payload && (
                  <View style={{ marginTop: 20, padding: 16, backgroundColor: '#1F2937', borderRadius: 8 }}>
                    <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
                      {JSON.stringify(selectedDetail.payload, null, 2)}
                    </Text>
                  </View>
                )}
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </Modal>
  );
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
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

