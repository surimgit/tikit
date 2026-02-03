import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatPageStyles as styles } from '@/styles/screens/chat/chatPage.styles';
import { getChatRooms } from '@/services/chat';
import type { ChatRoomListDto } from '@/types/chat';

interface ChatPageProps {
  accessToken?: string;
  onSelectRoom?: (roomId: number, roomName?: string) => void;
}

export function ChatPage({ accessToken, onSelectRoom }: ChatPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [chatRooms, setChatRooms] = useState<ChatRoomListDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadRooms = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    try {
      const res = await getChatRooms(accessToken);
      if (res.success && res.data) {
        setChatRooms(Array.isArray(res.data) ? res.data : []);
      }
    } catch (e) {
      console.error('[ChatPage] 채팅방 목록 조회 실패:', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  useEffect(() => {
    loadRooms();
  }, [loadRooms]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadRooms();
  };

  const filteredRooms = chatRooms.filter(room =>
    (room.name ?? '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (dateStr?: string) => {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMin = Math.floor(diffMs / 60000);
      if (diffMin < 1) return '방금';
      if (diffMin < 60) return `${diffMin}분 전`;
      const diffHour = Math.floor(diffMin / 60);
      if (diffHour < 24) return `${diffHour}시간 전`;
      const diffDay = Math.floor(diffHour / 24);
      return `${diffDay}일 전`;
    } catch {
      return '';
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 검색바 */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={18} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="이름으로 검색..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* 채팅방 목록 */}
      <ScrollView
        style={styles.chatList}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#3B82F6" />}
      >
        {filteredRooms.map((room) => (
          <TouchableOpacity
            key={room.roomId}
            style={styles.chatRoom}
            onPress={() => onSelectRoom?.(room.roomId!, room.name)}
          >
            {/* 아바타 */}
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(room.name ?? '?').charAt(0)}</Text>
              {(room.unreadCount ?? 0) > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{room.unreadCount}</Text>
                </View>
              )}
            </View>

            {/* 채팅방 정보 */}
            <View style={styles.chatInfo}>
              <View style={styles.chatHeader}>
                <Text style={styles.chatName}>{room.name ?? '채팅방'}</Text>
                <Text style={styles.chatTime}>{formatTime(room.lastMessageTime)}</Text>
              </View>
              <Text
                style={styles.chatLastMessage}
                numberOfLines={1}
              >
                {room.lastMessage ?? ''}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {filteredRooms.length === 0 && (
          <View style={styles.emptyContainer}>
            <Feather name="message-circle" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>채팅방이 없습니다</Text>
            <Text style={styles.emptySubText}>명함을 교환하고 채팅을 시작하세요</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
