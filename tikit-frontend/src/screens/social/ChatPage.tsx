import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatPageStyles as styles } from '@/styles/screens/chatPage.styles';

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

