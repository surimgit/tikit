import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatPageStyles as styles } from '@/styles/chatPage.styles';
import { chatApi } from '@/api/chatApi';

// 백엔드 데이터 타입에 맞춤
interface ChatRoom {
    roomId: number;
    name: string;
    unreadCount: number;
    lastMessage: string | null;
    // 필요 시 lastMessageTime 등 추가
}

interface ChatPageProps {
    myCardId: number; // 내 명함 ID (필수)
    onSelectRoom: (roomId: number, partnerName: string) => void;
}

export function ChatPage({ myCardId, onSelectRoom }: ChatPageProps) {
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // 채팅방 목록 불러오기
    const fetchRooms = useCallback(async () => {
        if (!myCardId) {
            setLoading(false);
            return;
        }
        try {
            const data = await chatApi.getMyRooms(myCardId);
            console.log('채팅방 목록 로드:', data);

            const mappedRooms = Array.isArray(data)
                ? data.map((r: any) => ({
                      roomId: r.roomId || r.id,
                      name: r.name || r.roomName || '알 수 없는 방',
                      unreadCount: r.unreadCount || 0,
                      lastMessage: r.lastMessage || '',
                  }))
                : [];

            setRooms(mappedRooms);
        } catch (error) {
            console.error('채팅방 목록 로드 실패', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [myCardId]);

    // 처음 들어올 때 로드
    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    const filteredRooms = rooms.filter((room) => room.name.toLowerCase().includes(searchQuery.toLowerCase()));

    if (loading) {
        return (
            <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>채팅</Text>
            </View>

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

            <ScrollView
                style={styles.chatList}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
            >
                {filteredRooms.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Feather name="message-circle" size={48} color="#6B7280" />
                        <Text style={styles.emptyText}>참여 중인 채팅방이 없습니다</Text>
                    </View>
                ) : (
                    filteredRooms.map((room) => (
                        <TouchableOpacity
                            key={room.roomId}
                            style={styles.chatRoom}
                            onPress={() => onSelectRoom(room.roomId, room.name)}
                        >
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{room.name.charAt(0)}</Text>
                                {room.unreadCount > 0 && (
                                    <View style={styles.unreadBadge}>
                                        <Text style={styles.unreadText}>{room.unreadCount}</Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.chatInfo}>
                                <View style={styles.chatHeader}>
                                    <Text style={styles.chatName}>{room.name}</Text>
                                </View>
                                <Text style={styles.chatLastMessage} numberOfLines={1}>
                                    {room.lastMessage || '(대화 없음)'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    ))
                )}
            </ScrollView>
        </View>
    );
}
