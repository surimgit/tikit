import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface ChatRoom {
  id: number;
  name: string;
  company: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  avatar: string;
}

interface ChatPageProps {
  onSelectRoom?: (roomId: number) => void;
}

// 채팅방 목록 페이지
export function ChatPage({ onSelectRoom }: ChatPageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  
  // 더미 채팅방 데이터
  const [chatRooms] = useState<ChatRoom[]>(__DEV__ ? [
    {
      id: 1,
      name: '강대혜',
      company: 'Innovation Labs',
      lastMessage: '네, 다음 주에 미팅 가능해요!',
      time: '30분 전',
      unreadCount: 2,
      avatar: '강',
    },
    {
      id: 2,
      name: '이서연',
      company: 'Design Studio Plus',
      lastMessage: '포트폴리오 보내드렸습니다',
      time: '2시간 전',
      unreadCount: 0,
      avatar: '이',
    },
    {
      id: 3,
      name: '박준영',
      company: 'Venture Partners',
      lastMessage: '감사합니다!',
      time: '1일 전',
      unreadCount: 0,
      avatar: '박',
    },
  ] : []);

  const filteredRooms = chatRooms.filter(room =>
    room.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    room.company.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.title}>채팅</Text>
      </View>

      {/* 검색바 */}
      <View style={styles.searchContainer}>
        <Feather name="search" size={18} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="이름 또는 회사로 검색..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* 채팅방 목록 */}
      <ScrollView style={styles.chatList}>
        {filteredRooms.map((room) => (
          <TouchableOpacity
            key={room.id}
            style={styles.chatRoom}
            onPress={() => onSelectRoom && onSelectRoom(room.id)}
          >
            {/* 아바타 */}
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{room.avatar}</Text>
              {room.unreadCount > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>{room.unreadCount}</Text>
                </View>
              )}
            </View>

            {/* 채팅방 정보 */}
            <View style={styles.chatInfo}>
              <View style={styles.chatHeader}>
                <Text style={styles.chatName}>{room.name}</Text>
                <Text style={styles.chatTime}>{room.time}</Text>
              </View>
              <Text style={styles.chatCompany}>{room.company}</Text>
              <Text 
                style={styles.chatLastMessage}
                numberOfLines={1}
              >
                {room.lastMessage}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2D2833',
    borderRadius: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
  },
  chatList: {
    flex: 1,
  },
  chatRoom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#2D2833',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    position: 'relative',
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  unreadBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#EF4444',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chatInfo: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  chatName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  chatTime: {
    fontSize: 12,
    color: '#6B7280',
  },
  chatCompany: {
    fontSize: 13,
    color: '#9CA3AF',
    marginBottom: 4,
  },
  chatLastMessage: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#9CA3AF',
    marginTop: 16,
  },
  emptySubText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
  },
});
