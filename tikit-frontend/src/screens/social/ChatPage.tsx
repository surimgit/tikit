import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatPageStyles as styles } from '@/styles/screens/chat/chatPage.styles';
import { chatApi } from '@/api/chatApi';
import { UserSelectorModal } from '@/components/chat/UserSelectorModal';

// 백엔드 데이터 타입에 맞춤
interface ChatRoom {
    roomId: number;
    name: string;
    unreadCount: number;
    lastMessage: string | null;
}

interface ChatPageProps {
    myCardId: number;
    onSelectRoom: (roomId: number, partnerName: string) => void;
}

export function ChatPage({ myCardId, onSelectRoom }: ChatPageProps) {
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalVisible, setModalVisible] = useState(false);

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

    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    const handleCreateChat = async (selectedIds: number[], names: string[]) => {
        if (!myCardId) return;
        setModalVisible(false); // 모달 닫기

        try {
            // 1. 방 이름 생성 (나 + 참여자들)
            // 너무 길어지면 ... 처리
            const roomName = names.join(', ');

            // 2. 채팅방 생성 API 호출
            console.log('채팅방 생성 요청:', roomName);
            // createRoom(name, myCardId)
            const createdRoom = await chatApi.createRoom(roomName, myCardId);

            if (createdRoom) {
                const roomId = createdRoom.roomId || createdRoom.id;
                console.log('방 생성 완료 RoomId:', roomId);

                // 3. 유저 초대
                // inviteUsers(roomId, myCardId, targetCardIds)
                if (selectedIds.length > 0) {
                    await chatApi.inviteUsers(roomId, myCardId, selectedIds);
                    console.log('유저 초대 완료:', selectedIds);
                }

                // 4. 목록 새로고침 및 이동
                await fetchRooms();
                onSelectRoom(roomId, roomName);
            }
        } catch (error) {
            console.error('채팅방 생성 실패:', error);
            Alert.alert('실패', '채팅방을 생성하지 못했습니다.');
        }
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

            {/* 채팅방 생성 플로팅 버튼 (왼쪽 하단) */}
            <TouchableOpacity
                style={styles.floatingButton}
                onPress={() => setModalVisible(true)}
            >
                <Feather name="plus" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            {/* 유저 선택 모달 */}
            <UserSelectorModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onCreate={handleCreateChat}
                myCardId={myCardId}
            />
        </View>
    );
}
