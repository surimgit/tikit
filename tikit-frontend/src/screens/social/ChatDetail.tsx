import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
    View, Text, TextInput, ScrollView, TouchableOpacity, 
    KeyboardAvoidingView, Platform, ActivityIndicator, Image, 
    Modal, StyleSheet, Dimensions, TouchableWithoutFeedback, Animated, Easing, FlatList 
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import * as ImagePicker from 'expo-image-picker';
import { chatDetailStyles as styles } from '@/styles/screens/chat/chatDetail.styles';
import { chatApi } from '@/api/chatApi';
import { getAccessToken } from '@/auth/tokenStorage';
import { API_BASE_URL } from '@/config/api';
import Toast from 'react-native-toast-message';


// 화면 너비 가져오기 (사이드 메뉴용)
const { width } = Dimensions.get('window');

interface Message {
    messageId: number;
    content: string;
    isMe: boolean;
    senderName: string;
    createdAt: string;
    type?: 'TEXT' | 'IMAGE' | 'SYSTEM';
    senderId?: number; // 참여자 목록 추출을 위해 추가
    unreadCount?: number;
}

interface ChatDetailProps {
    roomId: number;
    roomName?: string;
    myCardId: number;
    onBack: () => void;
    onInvite: () => void;
}

export function ChatDetail({ roomId, roomName = '채팅', myCardId, onBack, onInvite }: ChatDetailProps) {
    const [input, setInput] = useState(''); // input state (renamed from message to avoid conflict)
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(false);
    
    // 사이드 메뉴 상태 및 애니메이션 값
    const [isSideMenuVisible, setIsSideMenuVisible] = useState(false);
    const [participants, setParticipants] = useState<{name: string, id?: number, profileImage?: string, organization?: string, position?: string}[]>([]);
    
    // 애니메이션 값
    const slideAnim = useRef(new Animated.Value(width)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const flatListRef = useRef<FlatList>(null); // Unified ref
    const stompClient = useRef<Client | null>(null);
    const isFirstLoad = useRef(true);

    // 사이드 메뉴 열기
    const openSideMenu = () => {
        setIsSideMenuVisible(true);
        // 상태 업데이트 후 애니메이션 실행
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: 0,
                duration: 300,
                useNativeDriver: true,
                easing: Easing.out(Easing.ease), // 부드러운 감속 효과
            }),
            Animated.timing(fadeAnim, {
                toValue: 1,
                duration: 300,
                useNativeDriver: true,
            }),
        ]).start();
    };

    // 사이드 메뉴 닫기
    const closeSideMenu = () => {
        Animated.parallel([
            Animated.timing(slideAnim, {
                toValue: width,
                duration: 250,
                useNativeDriver: true,
                easing: Easing.in(Easing.ease),
            }),
            Animated.timing(fadeAnim, {
                toValue: 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start(() => {
            setIsSideMenuVisible(false);
        });
    };

    // 메시지 로드
    const loadMessages = useCallback(async () => {
        try {
            const data = await chatApi.getMessages(roomId, myCardId, undefined, 50); // Fetch initial 50
            const mapped = Array.isArray(data)
                ? data.map((m: any) => ({
                      messageId: m.messageId || m.id,
                      content: m.content || m.message || '',
                      isMe: m.isMe ?? m.isMine ?? (m.senderId === myCardId),
                      senderName: m.senderName || m.sender || '',
                      createdAt: m.createdAt || m.sentAt || '',
                      type: m.type || 'TEXT',
                      senderId: m.senderId,
                      unreadCount: m.unreadCount // Added unreadCount
                  }))
                : [];
             // Sort by ID (oldest first)
            mapped.sort((a: any, b: any) => a.messageId - b.messageId);
            setMessages(mapped);
            
            // Mark last message as read
            if (mapped.length > 0) {
                 // Will be handled in useEffect after connection
            }

        } catch (error) {
            console.error('메시지 로드 실패:', error);
        } finally {
            setLoading(false);
            isFirstLoad.current = false;
        }
    }, [roomId, myCardId]);

    // 초기 로드
    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    // 참여자 목록 추출
    const loadParticipants = async () => {
        try {
            const data = await chatApi.getParticipants(roomId);
            // 데이터 매핑 (백엔드 DTO -> 프론트 State)
            const mapped = data.map((p: any) => ({
                id: p.cardId,
                name: p.nickname || '이름 없음', 
                profileImage: p.profileImage,
                organization: p.organization,
                position: p.position
            }));
            setParticipants(mapped);
        } catch (error) {
            console.error('참여자 조회 실패:', error);
        }
    };

    // 화면 켜질 때 & 사이드 메뉴 열 때 갱신 (API 사용)
    useEffect(() => {
        if (isSideMenuVisible) {
            loadParticipants();
        }
    }, [isSideMenuVisible]);

    useEffect(() => {
        loadParticipants();
    }, [roomId]);

    // 소켓 연결
    useEffect(() => {
        let client: Client | null = null;

        const connect = async () => {
            const token = await getAccessToken();
            if (!token) return;

            const socketUrl = API_BASE_URL + '/ws-stomp';
            console.log('[Chat] SockJS 연결 시도:', socketUrl);

            client = new Client({
                webSocketFactory: () => new SockJS(socketUrl),
                connectHeaders: { Authorization: `Bearer ${token}` },
                debug: (str) => { /* console.log(str) */ },
                onConnect: () => {
                    console.log('[Chat] ✅ 소켓 연결 성공 (SockJS)');
                    setIsConnected(true);
                    
                    const subHeaders = { roomId: String(roomId) };
                    client?.subscribe(`/sub/chat/room/${roomId}`, (msg) => {
                         try {
                            const body = JSON.parse(msg.body);
                            
                            // 🔥 1. 읽음 처리 이벤트
                            if (body.type === 'READ') {
                                const lastReadMessageId = body.messageId || body.lastReadMessageId; 
                                setMessages((prev) => prev.map((m) => {
                                    if (m.messageId <= lastReadMessageId && (m.unreadCount || 0) > 0) {
                                        return { ...m, unreadCount: (m.unreadCount || 0) - 1 };
                                    }
                                    return m;
                                }));
                                return; 
                            }

                            // 🔥 2. 일반 채팅 메시지
                            const rawTime = body.createdAt || body.createdDate || body.sentAt || body.date;
                            const newMsg: Message = {
                                messageId: body.id || body.messageId || Date.now(),
                                content: body.message,
                                isMe: body.senderId === myCardId,
                                senderName: body.senderName || `User ${body.senderId}`,
                                createdAt: rawTime,
                                type: body.type || 'TEXT',
                                senderId: body.senderId,
                                unreadCount: body.unreadCount
                            };

                            setMessages((prev) => [...prev, newMsg]);
                            
                            // 내가 받은 메시지면 읽음 처리 전송
                            if (body.senderId !== myCardId) {
                                sendMarkAsRead(newMsg.messageId);
                            }

                        } catch (e) {
                            console.error('[Chat] 메시지 파싱 에러:', e);
                        }
                    }, subHeaders);

                     // 연결 후 마지막 메시지 읽음 처리
                    if (messages.length > 0) {
                        sendMarkAsRead(messages[messages.length - 1].messageId); 
                    }
                },
                onStompError: (frame) => {
                    console.error('[Chat] ❌ STOMP 에러:', frame.headers['message']);
                },
                onDisconnect: () => {
                    console.log('[Chat] 연결 해제됨');
                    setIsConnected(false);
                }
            });

            client.activate();
            stompClient.current = client;
        };

        connect();
        
        // Initial data fetch
        loadParticipants();
        loadMessages(); 

        return () => {
            if (stompClient.current) {
                console.log('[Chat] 연결 종료 요청');
                stompClient.current.deactivate();
                stompClient.current = null;
                setIsConnected(false);
            }
        };
    }, [roomId, myCardId]); // Removed messages dependency to avoid loop

    // Send Mark As Read
    const sendMarkAsRead = (lastMsgId: number) => {
        if (!stompClient.current || !stompClient.current.connected) return;

        stompClient.current.publish({
            destination: '/pub/chat/read',
            body: JSON.stringify({
                roomId: roomId,
                senderId: myCardId,
                messageId: lastMsgId
            }),
        });
    };

    // 스크롤 자동 이동 (기존 코드 유지)
    useEffect(() => {
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }, [messages]);

    const handleSend = () => {
        if (!input.trim() || !stompClient.current || !isConnected) return;

        const messageDto = {
            roomId: roomId,
            senderId: myCardId,
            message: input,
            type: 'TEXT',
        };

        try {
            stompClient.current.publish({
                destination: '/pub/chat/message',
                body: JSON.stringify(messageDto),
            });
            setInput('');
        } catch (error) {
            console.error('[Chat] 전송 실패:', error);
            Toast.show({
                type: 'error',
                text1: '메시지 전송에 실패했습니다.',
            });
        }
    };

    const handleImagePick = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                quality: 0.8,
                allowsEditing: false, 
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                
                 const uploadResult = await chatApi.uploadImage(asset);
                 if (!uploadResult || !uploadResult.url) {
                     // Alert.alert('오류', '이미지 업로드에 실패했습니다.'); // Alert import needed if used
                     Toast.show({ type: 'error', text1: '이미지 업로드 실패' });
                     return;
                 }
 
                 const imageUrl = uploadResult.url;
 
                 if (stompClient.current && isConnected) {
                     const messageDto = {
                         roomId: roomId,
                         senderId: myCardId,
                         message: imageUrl,
                         type: 'IMAGE',
                     };
 
                     stompClient.current.publish({
                         destination: '/pub/chat/message',
                         body: JSON.stringify(messageDto),
                     });
                 }
            }
        } catch (error) {
            console.error('이미지 전송 실패:', error);
            Toast.show({ type: 'error', text1: '이미지 전송 실패' });
        }
    };

    // 날짜/시간 포맷 함수들 (기존 코드 유지)
    const getDateString = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return '';
            return date.toLocaleDateString('ko-KR');
        } catch { return ''; }
    };

    const formatDate = (dateStr: string) => { // formatDateSeparator 대신 formatDate 사용
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            if (isNaN(date.getTime())) return '';
            return new Intl.DateTimeFormat('ko-KR', {
                year: 'numeric', month: 'long', day: 'numeric', weekday: 'long',
            }).format(date);
        } catch { return ''; }
    };

    const formatTime = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const inputDate = new Date(dateStr);
            if (isNaN(inputDate.getTime())) return '';
            return new Intl.DateTimeFormat('ko-KR', {
                hour: '2-digit', minute: '2-digit', hour12: true,
            }).format(inputDate);
        } catch (e) { return ''; }
    };

    // 참여자 프로필 이미지 가져오기 (새로 추가)
    const getProfileImage = (senderId?: number) => {
        if (!senderId) return undefined;
        const participant = participants.find(p => p.id === senderId); // Changed to p.id
        return participant?.profileImage;
    };

    if (loading && isFirstLoad.current) { // 초기 로딩 상태
        return (
            <View style={[styles.container, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        );
    }

    const renderItem = ({ item: msg, index }: { item: Message; index: number }) => {
        const isSystem = msg.type === 'SYSTEM';

        // 날짜 구분선 (이전 메시지와 날짜가 다르면 표시)
        let showDateSeparator = false;
        if (index === 0) {
            showDateSeparator = true;
        } else {
            const prevMsg = messages[index - 1];
            const prevDate = new Date(prevMsg.createdAt).toDateString();
            const currDate = new Date(msg.createdAt).toDateString();
            if (prevDate !== currDate) showDateSeparator = true;
        }

        return (
            <View>
                {showDateSeparator && (
                    <View style={styles.dateSeparatorContainer}>
                        <Text style={styles.dateSeparatorText}>{formatDate(msg.createdAt)}</Text>
                    </View>
                )}

                {isSystem ? (
                    <View style={styles.systemMessageContainer}>
                        <Text style={styles.systemMessageText}>{msg.content}</Text>
                    </View>
                ) : (
                    <View style={[
                        styles.messageRow,
                        msg.isMe ? styles.myMessageRow : styles.theirMessageRow,
                        { alignItems: 'flex-start' }
                    ]}>
                        {!msg.isMe && (
                            <View style={styles.avatar}>
                                {getProfileImage(msg.senderId) ? (
                                    <Image
                                        source={{ uri: getProfileImage(msg.senderId) }}
                                        style={{ width: 32, height: 32, borderRadius: 16 }}
                                    />
                                ) : (
                                    <Text style={styles.avatarText}>{msg.senderName.charAt(0)}</Text>
                                )}
                            </View>
                        )}
                        <View style={styles.messageContentContainer}>
                            {!msg.isMe && <Text style={styles.senderName}>{msg.senderName}</Text>}

                            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: msg.isMe ? 'flex-end' : 'flex-start' }}>

                                {/* 1. 내 메시지일 때: 말풍선 왼쪽에 숫자 표시 */}
                                {msg.isMe && (
                                    <View style={{ alignItems: 'flex-end', marginRight: 4 }}>
                                        {(msg.unreadCount || 0) > 0 && (
                                            <Text style={{ color: '#F59E0B', fontSize: 10, marginBottom: 2 }}>
                                                {msg.unreadCount}
                                            </Text>
                                        )}
                                        <Text style={styles.messageTime}>{formatTime(msg.createdAt)}</Text>
                                    </View>
                                )}

                                {msg.type === 'IMAGE' ? (
                                    <View style={[
                                        styles.messageBubble, 
                                        msg.isMe ? styles.myMessageBubble : styles.theirMessageBubble 
                                    ]}>
                                        <Image
                                            source={{ uri: msg.content }}
                                            style={styles.imageMessage} 
                                            resizeMode="cover"
                                        />
                                    </View>
                                ) : (
                                    <View style={[
                                        styles.messageBubble,
                                        msg.isMe ? styles.myMessageBubble : styles.theirMessageBubble
                                    ]}>
                                        <Text style={styles.messageText}>
                                            {msg.content}
                                        </Text>
                                    </View>
                                )}

                                {/* 2. 상대 메시지일 때: 말풍선 오른쪽에 숫자 표시 */}
                                {!msg.isMe && (
                                    <View style={{ marginLeft: 4 }}>
                                        {(msg.unreadCount || 0) > 0 && (
                                            <Text style={{ color: '#F59E0B', fontSize: 10, marginBottom: 2 }}>
                                                {msg.unreadCount}
                                            </Text>
                                        )}
                                        <Text style={styles.messageTime}>{formatTime(msg.createdAt)}</Text>
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                )}
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { flex: 1 }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* ... (Header) */}
            <View style={styles.header}>
                <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Feather name="arrow-left" size={24} color="#ffffff" />
                </TouchableOpacity>

                <View style={styles.headerInfo}>
                    <Text style={styles.headerName}>{roomName}</Text>
                    {/* 연결 상태 표시 */}
                    <View style={{
                        width: 6, height: 6, borderRadius: 3,
                        backgroundColor: isConnected ? '#4ADE80' : '#EF4444',
                        marginLeft: 8, marginTop: 2
                    }} />
                </View>

                {/* 사이드 메뉴 오픈 버튼 onClick 수정 */}
                <TouchableOpacity
                    onPress={openSideMenu}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                    <Feather name="users" size={24} color="#ffffff" />
                </TouchableOpacity>
            </View>

            {/* ... (Message List & Input) */}
            <FlatList
                ref={flatListRef} // scrollRef 대신 flatListRef 사용
                data={messages}
                keyExtractor={(item) => item.messageId.toString()}
                renderItem={renderItem}
                style={styles.messageList}
                contentContainerStyle={[styles.messageListContent, { paddingBottom: 20 }]}
                onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
                onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
            />

            {/* 입력창 */}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.attachButton} onPress={handleImagePick}>
                    <Feather name="plus" size={24} color="#9ca3af" />
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    value={input} // Use input state
                    onChangeText={setInput}
                    placeholder="메시지를 입력하세요"
                    placeholderTextColor="#6b7280"
                    multiline
                    maxLength={1000}
                    editable={isConnected} 
                />
                <TouchableOpacity
                    style={[styles.sendButton, (!input.trim() || !isConnected) && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={!input.trim() || !isConnected}
                >
                    <Feather name="arrow-up" size={20} color="#ffffff" />
                </TouchableOpacity>
            </View>

            {/* 🔥 사이드 메뉴 (Modal with Custom Slide Animation) */}
            {/* Side Menu Modal */}
            <Modal visible={isSideMenuVisible} transparent={true} animationType="none" onRequestClose={closeSideMenu}>
                <View style={localStyles.modalOverlay}>
                    {/* 배경 페이드 애니메이션 & 터치 시 닫기 */}
                    <TouchableWithoutFeedback onPress={closeSideMenu}>
                        <Animated.View style={[localStyles.modalBackground, { opacity: fadeAnim }]} />
                    </TouchableWithoutFeedback>

                    {/* 메뉴 슬라이드 애니메이션 */}
                    <Animated.View 
                        style={[
                            localStyles.sideMenuContainer, 
                            { transform: [{ translateX: slideAnim }] }
                        ]}
                    >
                        <View style={localStyles.sideMenuHeader}>
                            <Text style={localStyles.sideMenuTitle}>대화상대</Text>
                            <TouchableOpacity onPress={closeSideMenu}>
                                <Feather name="x" size={24} color="#ffffff" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={localStyles.participantList}>
                            {participants.map((p, idx) => (
                                <View key={idx} style={localStyles.participantItem}>
                                    <View style={localStyles.participantAvatar}>
                                        {p.profileImage ? (
                                             <Image 
                                                source={{ uri: p.profileImage }} 
                                                style={{ width: 40, height: 40, borderRadius: 20 }}
                                            />
                                        ) : (
                                            <Text style={localStyles.participantAvatarText}>{p.name?.charAt(0)}</Text>
                                        )}
                                    </View>
                                    <View>
                                        <Text style={localStyles.participantName}>{p.name}</Text>
                                        {(p.organization || p.position) && (
                                            <Text style={localStyles.participantSubInfo}>
                                                {p.organization} {p.position && `| ${p.position}`}
                                            </Text>
                                        )}
                                    </View>
                                </View>
                            ))}
                            {participants.length === 0 && (
                                <Text style={localStyles.emptyText}>참여자가 없습니다.</Text>
                            )}
                        </ScrollView>

                        <TouchableOpacity 
                            style={localStyles.inviteButton}
                            onPress={() => {
                                closeSideMenu();
                                setTimeout(() => onInvite(), 300);
                            }}
                        >
                            <Feather name="plus-circle" size={20} color="#fff" style={{ marginRight: 8 }} />
                            <Text style={localStyles.inviteButtonText}>초대하기</Text>
                        </TouchableOpacity>
                    </Animated.View>
                </View>
            </Modal>
        </KeyboardAvoidingView>
    );
}

// 🔥 사이드 메뉴용 로컬 스타일
const localStyles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    modalBackground: {
        flex: 1,
    },
    sideMenuContainer: {
        width: width * 0.7, // 화면의 70% 차지
        backgroundColor: '#0b0e14', // Dark Background
        paddingTop: Platform.OS === 'ios' ? 50 : 20,
        paddingBottom: 20,
        borderLeftWidth: 1,
        borderLeftColor: '#1f2937',
    },
    sideMenuHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#1f2937', // Dark Separator
        paddingBottom: 15,
    },
    sideMenuTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ffffff', // White text
    },
    participantList: {
        flex: 1,
        paddingHorizontal: 20,
    },
    participantItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
    },
    participantAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#1f2937', // Dark Gray Avatar bg
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    participantAvatarText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#ffffff',
    },
    participantName: {
        fontSize: 16,
        color: '#ffffff', // White text
    },
    participantSubInfo: {
        fontSize: 12,
        color: '#9ca3af',
        marginTop: 2,
    },
    emptyText: {
        color: '#9ca3af', // Gray text
        textAlign: 'center',
        marginTop: 20,
    },
    inviteButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#7c3aed', // Purple accent
        marginHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 8,
        marginTop: 10,
    },
    inviteButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    }
});