import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { chatPageStyles as styles } from '@/styles/screens/chat/chatPage.styles';
import { chatApi } from '@/api/chatApi';
import { UserSelectorModal } from '@/components/chat/UserSelectorModal';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/auth/tokenStorage';

// 백엔드 데이터 타입에 맞춤
interface ChatRoom {
    roomId: number;
    name: string;
    unreadCount: number;
    lastMessage: string | null;
    lastMessageTime: string | null; // 시간 필드 추가
}

interface ChatPageProps {
    myCardId: number;
    myUserId?: number; // 🔥 알림 구독용 User ID
    onSelectRoom: (roomId: number, partnerName: string) => void;
}

export function ChatPage({ myCardId, myUserId, onSelectRoom }: ChatPageProps) {
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [modalVisible, setModalVisible] = useState(false);
    const stompClient = useRef<Client | null>(null);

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
                    // 백엔드에서 주는 시간 필드명이 createdAt 혹은 updatedAt 혹은 lastMessageTime 인지 확인 필요
                    // 일단 가능한 모든 경우의 수를 체크
                    lastMessageTime: r.lastMessageTime || r.lastMessageCreatedAt || r.createdAt || r.updatedAt || r.sentAt || null, 
                }))
                : [];
            
            // 최신순 정렬 (시간이 없으면 맨 뒤로)
            mappedRooms.sort((a, b) => {
                const timeA = a.lastMessageTime ? new Date(a.lastMessageTime).getTime() : 0;
                const timeB = b.lastMessageTime ? new Date(b.lastMessageTime).getTime() : 0;
                return timeB - timeA;
            });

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

    // 🔥 실시간 알림 구독 (채팅방 목록 갱신)
    useEffect(() => {
        if (!myUserId) return;

        let client: Client | null = null;

        const connect = async () => {
            const token = await getAccessToken();
            if (!token) return;

            const wsUrl = API_BASE_URL + '/ws-stomp';
            console.log('[ChatPage] 소켓 연결 시도:', wsUrl);

            client = new Client({
                webSocketFactory: () => new SockJS(wsUrl),
                connectHeaders: { Authorization: `Bearer ${token}` },
                debug: (str) => { /* console.log('[List Debug]', str) */ },
                
                onConnect: () => {
                    console.log('[ChatPage] ✅ 목록 갱신용 소켓 연결 성공');
                    
                    // 내 User ID로 오는 알림 구독
                    // 예: /sub/account/1
                    client?.subscribe(`/sub/account/${myUserId}`, (msg) => {
                        try {
                            console.log('[ChatPage] 🔔 알림 수신:', msg.body);
                            const payload = JSON.parse(msg.body);

                            // 채팅 알림인지 확인 (unreadCountIncrement가 있으면 채팅임)
                            if (payload.unreadCountIncrement !== undefined) {
                                handleListUpdate(payload);
                            }
                        } catch (e) {
                            console.error('[ChatPage] 알림 파싱 에러:', e);
                        }
                    });
                },
                onStompError: (frame) => console.error('[ChatPage] STOMP 에러:', frame.headers['message']),
            });

            client.activate();
            stompClient.current = client;
        };

        connect();

        return () => {
            if (stompClient.current) {
                console.log('[ChatPage] 소켓 연결 해제');
                stompClient.current.deactivate();
                stompClient.current = null;
            }
        };
    }, [myUserId]);

    // 목록 UI 갱신 로직 (handleListUpdate)
    const handleListUpdate = (updateData: any) => {
        // 내 명함으로 온 알림인지 확인
        if (updateData.targetCardId && Number(updateData.targetCardId) !== myCardId) return;

        setRooms((prevRooms) => {
            const roomIndex = prevRooms.findIndex(r => r.roomId === updateData.roomId);
            
            let newRooms = [...prevRooms];
            let updatedRoom: ChatRoom;

            if (roomIndex !== -1) {
                // 기존 방이 있으면 가져와서 업데이트
                updatedRoom = { ...newRooms[roomIndex] };
                // 기존 위치에서 제거
                newRooms.splice(roomIndex, 1);
            } else {
                // 방이 없으면 새로고침 (혹은 새 객체 생성)
                fetchRooms();
                return prevRooms;
            }

            // 내용 업데이트 및 맨 앞으로 이동
            updatedRoom.lastMessage = updateData.lastMessage;
            updatedRoom.unreadCount += (updateData.unreadCountIncrement || 0);
            
            // 소켓 메시지에 있는 createdAt 사용 ('2026-02-04T23:15:30...')
            if (updateData.createdAt) {
                updatedRoom.lastMessageTime = updateData.createdAt;
            }

            // 맨 앞에 추가 (단순 최신순 정렬 효과)
            newRooms.unshift(updatedRoom);
            return newRooms;
        });
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    const handleCreateChat = async (selectedIds: number[], names: string[]) => {
        if (!myCardId) return;
        setModalVisible(false); // 모달 닫기
        // ... (생략) ...
    };
    
    // 시간 포맷함수 (ChatList용)
    const formatListTime = (dateStr: string | null) => {
        if (!dateStr) return '';
        try {
            // T 값 그대로 파싱 (Local Time으로 해석됨)
            // 나노세컨드만 제거하여 Date 객체 생성 (날짜 비교용)
            const safeStr = dateStr.replace(/(\.\d{3})\d+/, '$1');
            const date = new Date(safeStr);
            const now = new Date();
            
            // 날짜 비교 (오늘인지 아닌지)
            const isToday = date.getFullYear() === now.getFullYear() &&
                            date.getMonth() === now.getMonth() &&
                            date.getDate() === now.getDate();
            
            if (isToday) {
                // 오늘이면 시간 표시 (문자열 파싱 방식 사용 - 가장 정확함)
                const timePart = dateStr.includes('T') ? dateStr.split('T')[1] : dateStr;
                const [hStr, mStr] = timePart.split(':');
                const hour = parseInt(hStr, 10);
                const minute = parseInt(mStr, 10);

                if (!isNaN(hour) && !isNaN(minute)) {
                    const ampm = hour >= 12 ? '오후' : '오전';
                    const displayHour = hour % 12 || 12;
                    const displayMinute = minute < 10 ? `0${minute}` : minute;
                    return `${ampm} ${displayHour}:${displayMinute}`;
                }
            }
            // 오늘 아니면 날짜 표시
            return date.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' });
        } catch {
            return '';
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
                                    {/* 시간 표시 추가 */}
                                    <Text style={[styles.chatLastMessage, { fontSize: 11, color: '#9CA3AF' }]}>
                                        {formatListTime(room.lastMessageTime)}
                                    </Text>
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
