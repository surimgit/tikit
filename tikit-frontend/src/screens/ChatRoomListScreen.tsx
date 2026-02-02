import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, RefreshControl } from 'react-native';
import { chatApi } from '@/api/chatApi';

interface ChatRoom {
    roomId: number;
    name: string;
    unreadCount: number;
    lastMessage: string | null;
    // 필요한 경우 이미지 URL 등 추가
}

interface ChatRoomListProps {
    myCardId: number; // 내 명함 ID (필수)
    onEnterRoom: (roomId: number, partnerName: string) => void; // 방 클릭 시 이동 함수
}

export function ChatRoomListScreen({ myCardId, onEnterRoom }: ChatRoomListProps) {
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // 1. 방 목록 불러오기 함수
    const fetchRooms = useCallback(async () => {
        if (!myCardId) return;
        try {
            const data = await chatApi.getMyRooms(myCardId);
            console.log('채팅방 목록 로드 성공:', data);
            setRooms(Array.isArray(data) ? data : []); // 배열인지 확인 후 저장
        } catch (e) {
            console.error('방 목록 로드 실패', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [myCardId]);

    // 2. 처음 켜질 때 로드
    useEffect(() => {
        fetchRooms();
    }, [fetchRooms]);

    // 3. 당겨서 새로고침 (Pull-to-Refresh)
    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.headerTitle}>💬 채팅 목록</Text>

            {rooms.length === 0 ? (
                <View style={styles.center}>
                    <Text style={styles.emptyText}>참여 중인 채팅방이 없습니다.</Text>
                </View>
            ) : (
                <FlatList
                    data={rooms}
                    keyExtractor={(item) => item.roomId.toString()}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.roomItem} onPress={() => onEnterRoom(item.roomId, item.name)}>
                            {/* 왼쪽: 방 이름 & 마지막 메시지 */}
                            <View style={styles.roomInfo}>
                                <Text style={styles.roomName}>{item.name}</Text>
                                <Text style={styles.lastMessage} numberOfLines={1}>
                                    {item.lastMessage || '(대화 내용 없음)'}
                                </Text>
                            </View>

                            {/* 오른쪽: 안 읽은 배지 */}
                            {item.unreadCount > 0 && (
                                <View style={styles.badge}>
                                    <Text style={styles.badgeText}>{item.unreadCount}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#111827', paddingHorizontal: 16, paddingTop: 20 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerTitle: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 20 },

    roomItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#1F2937',
        padding: 16,
        borderRadius: 12,
        marginBottom: 10,
    },
    roomInfo: { flex: 1, marginRight: 10 },
    roomName: { color: 'white', fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
    lastMessage: { color: '#9CA3AF', fontSize: 14 },

    badge: {
        backgroundColor: '#EF4444',
        borderRadius: 12,
        minWidth: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 6,
    },
    badgeText: { color: 'white', fontSize: 12, fontWeight: 'bold' },
    emptyText: { color: '#9CA3AF', fontSize: 16 },
});
