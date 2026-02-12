import React, { useState, useCallback, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, RefreshControl, FlatList, Image } from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import { Feather } from '@expo/vector-icons';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { chatPageStyles as styles } from '@/styles/screens/chat/chatPage.styles';
import { chatApi } from '@/api/chatApi';
import { UserSelectorModal } from '@/components/chat/UserSelectorModal';
import { ConfirmationModal } from '@/components/modals/ConfirmationModal';
import { API_BASE_URL } from '@/config/api';
import { getAccessToken } from '@/auth/tokenStorage';
import Toast from 'react-native-toast-message';
import { fetchMyCardList } from '@/services/mycard';
import { MyCardSummary } from '@/types/mycard';
import { CardSelectorModal } from '@/components/chat/CardSelectorModal';

interface ChatRoom {
    roomId: number;
    name: string;
    unreadCount: number;
    lastMessage: string | null;
    lastMessageTime: string | null;
    profileImageUrl?: string | null; // 프로필 이미지 추가
}

interface ChatPageProps {
    myCardId: number;
    myUserId?: number;
    onSelectRoom: (roomId: number, partnerName: string) => void;
}

export function ChatPage({ myCardId, myUserId, onSelectRoom }: ChatPageProps) {
    const [rooms, setRooms] = useState<ChatRoom[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    
    // 모달 상태
    const [modalVisible, setModalVisible] = useState(false); // 친구 선택 모달
    const [cardSelectorVisible, setCardSelectorVisible] = useState(false); // 내 명함 선택 모달
    const [leaveModalVisible, setLeaveModalVisible] = useState(false); // 나가기 확인 모달
    
    const [selectedRoomId, setSelectedRoomId] = useState<number | null>(null);
    const [myCards, setMyCards] = useState<MyCardSummary[]>([]);
    const [senderCardId, setSenderCardId] = useState<number>(myCardId); 

    const stompClient = useRef<Client | null>(null);

    // 내 명함 목록 로드
    const loadMyCards = useCallback(async () => {
        try {
            const token = await getAccessToken();
            if (!token) return;
            const response = await fetchMyCardList(token);
            if (response.success && response.data) {
                setMyCards(response.data.cards);
            }
        } catch (error) {
            console.error('내 명함 목록 로드 실패:', error);
        }
    }, []);

    useEffect(() => {
        loadMyCards();
    }, [loadMyCards]);

    const handleLeaveConfirm = async () => {
        if (!selectedRoomId || !myCardId) return;

        try {
            await chatApi.leaveRoom(selectedRoomId, myCardId);
            Toast.show({
                type: 'success',
                text1: '채팅방을 나갔습니다.',
            });
            // 목록에서 제거
            setRooms(prev => prev.filter(r => r.roomId !== selectedRoomId));
        } catch (err) {
            console.error('방 나가기 실패:', err);
            Toast.show({
                type: 'error',
                text1: '방 나가기 실패',
                text2: '잠시 후 다시 시도해주세요.',
            });
        } finally {
            setLeaveModalVisible(false);
            setSelectedRoomId(null);
        }
    };

    const handleLeavePress = (roomId: number) => {
        if (!myCardId) return;
        setSelectedRoomId(roomId);
        setLeaveModalVisible(true);
    };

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
                    lastMessageTime: r.lastMessageTime || r.lastMessageCreatedAt || r.createdAt || r.updatedAt || r.sentAt || null, 
                    profileImageUrl: r.profileImageUrl || null, // 이미지 매핑
                }))
                : [];
            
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

    // 실시간 알림 구독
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
                debug: (str) => { },
                
                onConnect: () => {
                    console.log('[ChatPage] ✅ 목록 갱신용 소켓 연결 성공');
                    
                    client?.subscribe(`/sub/account/${myUserId}`, (msg) => {
                        try {
                            const payload = JSON.parse(msg.body);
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

    const handleListUpdate = (updateData: any) => {
        if (updateData.targetCardId && Number(updateData.targetCardId) !== myCardId) return;

        setRooms((prevRooms) => {
            const roomIndex = prevRooms.findIndex(r => r.roomId === updateData.roomId);
            
            let newRooms = [...prevRooms];
            let updatedRoom: ChatRoom;

            if (roomIndex !== -1) {
                updatedRoom = { ...newRooms[roomIndex] };
                newRooms.splice(roomIndex, 1);
            } else {
                fetchRooms();
                return prevRooms;
            }

            updatedRoom.lastMessage = updateData.lastMessage;
            updatedRoom.unreadCount += (updateData.unreadCountIncrement || 0);
            
            if (updateData.createdAt) {
                updatedRoom.lastMessageTime = updateData.createdAt;
            }

            newRooms.unshift(updatedRoom);
            return newRooms;
        });
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchRooms();
    };

    // + 버튼 클릭 시 로직
    const handlePlusPress = () => {
        if (myCards.length > 1) {
            setCardSelectorVisible(true);
        } else {
            setSenderCardId(myCardId);
            setModalVisible(true);
        }
    };

    // 명함 선택 완료 시 로직
    const handleCardSelected = (cardId: number) => {
        setSenderCardId(cardId);
        setCardSelectorVisible(false);
        setTimeout(() => setModalVisible(true), 300);
    };

    const handleCreateChat = async (selectedIds: number[], names: string[]) => {
        if (!senderCardId) return;

        try {
            const roomName = names.join(', ');
            console.log(`[ChatPage] 1. 방 생성 시도: ${roomName} (Sender: ${senderCardId})`);

            const newRoom = await chatApi.createRoom(roomName, senderCardId);
            
            if (!newRoom || !newRoom.roomId) {
                throw new Error('방 생성 후 ID를 받지 못했습니다.');
            }
            
            console.log(`[ChatPage] 2. 방 생성 완료 (ID: ${newRoom.roomId}), 초대 시작...`);

            if (selectedIds.length > 0) {
                await chatApi.inviteUsers(newRoom.roomId, senderCardId, selectedIds);
                console.log('[ChatPage] 3. 유저 초대 완료');
            }

            setModalVisible(false);
            fetchRooms();
            
            onSelectRoom(newRoom.roomId, newRoom.name);

        } catch (error) {
            console.error('[ChatPage] 방 생성/초대 실패:', error);
            Toast.show({
                type: 'error',
                text1: '채팅방 생성 중 문제가 발생했습니다.',
            });
        }
    };
    
    const formatListTime = (dateStr: string | null) => {
        if (!dateStr) return '';
        try {
            const inputDate = new Date(dateStr);
            
            if (isNaN(inputDate.getTime())) return '';

            const now = new Date();
            const isToday = inputDate.getFullYear() === now.getFullYear() &&
                            inputDate.getMonth() === now.getMonth() &&
                            inputDate.getDate() === now.getDate();

            if (isToday) {
                return new Intl.DateTimeFormat('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                }).format(inputDate);
            } else {
                return `${inputDate.getMonth() + 1}월 ${inputDate.getDate()}일`;
            }
        } catch (e) {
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

            <FlatList
                data={filteredRooms}
                keyExtractor={(item) => item.roomId.toString()}
                renderItem={({ item }) => (
                    <Swipeable
                        renderRightActions={(progress, dragX) => {
                            return (
                                <TouchableOpacity
                                    style={{
                                        backgroundColor: '#EF4444',
                                        justifyContent: 'center',
                                        alignItems: 'center',
                                        width: 80,
                                        height: '100%',
                                    }}
                                    onPress={() => handleLeavePress(item.roomId)}
                                >
                                    <View style={{ alignItems: 'center' }}>
                                            <Feather name="log-out" size={24} color="#FFFFFF" />
                                            <Text style={{ color: '#FFFFFF', fontSize: 12, marginTop: 4, fontWeight: '600' }}>나가기</Text>
                                    </View>
                                </TouchableOpacity>
                            );
                        }}
                    >
                        <TouchableOpacity
                            style={styles.chatRoom}
                            onPress={() => onSelectRoom(item.roomId, item.name)}
                            activeOpacity={0.7}
                        >
                            <View style={styles.avatar}>
                                {item.profileImageUrl ? (
                                    <View style={{ width: 56, height: 56, borderRadius: 28, overflow: 'hidden' }}>
                                        {/* @ts-ignore */}
                                        <Image 
                                            source={{ uri: item.profileImageUrl }} 
                                            style={{ width: '100%', height: '100%' }}
                                            resizeMode="cover"
                                        />
                                    </View>
                                ) : (
                                    <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
                                )}
                                {item.unreadCount > 0 && (
                                    <View style={styles.unreadBadge}>
                                        <Text style={styles.unreadText}>{item.unreadCount}</Text>
                                    </View>
                                )}
                            </View>

                            <View style={styles.chatInfo}>
                                <View style={styles.chatHeader}>
                                    <Text style={styles.chatName}>{item.name}</Text>
                                    <Text style={[styles.chatLastMessage, { fontSize: 11, color: '#9CA3AF' }]}>
                                        {formatListTime(item.lastMessageTime)}
                                    </Text>
                                </View>
                                <Text style={styles.chatLastMessage} numberOfLines={1}>
                                    {item.lastMessage || '(대화 없음)'}
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </Swipeable>
                )}
                contentContainerStyle={{ paddingBottom: 100 }}
                style={styles.chatList}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#fff" />}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Feather name="message-circle" size={48} color="#6B7280" />
                        <Text style={styles.emptyText}>참여 중인 채팅방이 없습니다</Text>
                    </View>
                }
            />

            {/* 채팅방 생성 플로팅 버튼 */}
            <TouchableOpacity
                style={styles.floatingButton}
                onPress={handlePlusPress}
            >
                <Feather name="plus" size={32} color="#FFFFFF" />
            </TouchableOpacity>

            {/* 내 명함 선택 모달 */}
            <CardSelectorModal
                visible={cardSelectorVisible}
                onClose={() => setCardSelectorVisible(false)}
                myCards={myCards}
                onSelect={handleCardSelected}
            />

            {/* 유저 선택 모달 */}
            <UserSelectorModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onCreate={handleCreateChat}
                myCardId={senderCardId}
            />

            {/* 나가기 확인 모달 */}
            <ConfirmationModal
                visible={leaveModalVisible}
                onClose={() => setLeaveModalVisible(false)}
                onConfirm={handleLeaveConfirm}
                title="채팅방 나가기"
                message="정말 이 채팅방을 나가시겠습니까? 대화 내용이 모두 사라집니다."
                confirmText="나가기"
                confirmButtonColor="#EF4444"
            />
        </View>
    );
}
