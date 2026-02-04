import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { chatDetailStyles as styles } from '@/styles/screens/chat/chatDetail.styles';
import { chatApi } from '@/api/chatApi';
import { getAccessToken } from '@/auth/tokenStorage';
import { API_BASE_URL } from '@/config/api';

interface Message {
    messageId: number;
    content: string;
    isMe: boolean;
    senderName: string;
    createdAt: string;
}

interface ChatDetailProps {
    roomId: number;
    roomName?: string;
    myCardId: number;
    onBack: () => void;
}

export function ChatDetail({ roomId, roomName = '채팅', myCardId, onBack }: ChatDetailProps) {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [isConnected, setIsConnected] = useState(false);
    const scrollRef = useRef<ScrollView>(null);
    const stompClient = useRef<Client | null>(null);

    // 메시지 로드 (기존 API 유지)
    const loadMessages = useCallback(async () => {
        try {
            const data = await chatApi.getMessages(roomId, myCardId);
            const mapped = Array.isArray(data)
                ? data.map((m: any) => ({
                      messageId: m.messageId || m.id,
                      content: m.content || m.message || '',
                      isMe: m.isMe ?? m.isMine ?? (m.senderId === myCardId),
                      senderName: m.senderName || m.sender || '',
                      createdAt: m.createdAt || m.sentAt || '',
                  }))
                : [];
            setMessages(mapped);
        } catch (error) {
            console.error('메시지 로드 실패:', error);
        } finally {
            setLoading(false);
        }
    }, [roomId, myCardId]);

    // 초기 로드
    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    // 소켓 연결
    useEffect(() => {
        let client: Client | null = null;

        const connect = async () => {
            const token = await getAccessToken();
            if (!token) return;

            // SockJS 사용을 위해 http 주소 그대로 사용 (SockJS가 알아서 처리)
            const socketUrl = API_BASE_URL + '/ws-stomp';
            console.log('[Chat] SockJS 연결 시도:', socketUrl);

            client = new Client({
                // webSocketFactory를 사용하여 SockJS 클라이언트 반환
                webSocketFactory: () => new SockJS(socketUrl),
                connectHeaders: { Authorization: `Bearer ${token}` },
                debug: (str) => {
                     // console.log('[STOMP Debug]', str);
                },
                onConnect: () => {
                    console.log('[Chat] ✅ 소켓 연결 성공 (SockJS)');
                    setIsConnected(true);
                    
                    // 구독 헤더에 roomId 추가 (백엔드 요구사항)
                    const subHeaders = { roomId: String(roomId) };
                    
                    // 구독 경로: /sub/chat/room/{roomId}
                    client?.subscribe(`/sub/chat/room/${roomId}`, (msg) => {
                        try {
                            const body = JSON.parse(msg.body);
                            console.log('[Chat] 📩 메시지 수신:', body);
                            
                            const newMsg: Message = {
                                messageId: body.id || Date.now(),
                                content: body.message,
                                isMe: body.senderId === myCardId,
                                senderName: body.senderName || `User ${body.senderId}`,
                                createdAt: body.createdAt || new Date().toISOString(),
                            };

                            setMessages(prev => [...prev, newMsg]);
                        } catch (e) {
                            console.error('[Chat] 메시지 파싱 에러:', e);
                        }
                    }, subHeaders);
                },
                onStompError: (frame) => {
                    console.error('[Chat] ❌ STOMP 에러:', frame.headers['message']);
                    console.error('[Chat] 상세:', frame.body);
                },
                onWebSocketError: (event) => {
                    console.error('[Chat] ❌ WebSocket 에러:', event);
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

        return () => {
            if (stompClient.current) {
                console.log('[Chat] 연결 종료 요청');
                stompClient.current.deactivate();
                stompClient.current = null;
                setIsConnected(false);
            }
        };
    }, [roomId, myCardId]);

    // 스크롤 자동 이동
    useEffect(() => {
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }, [messages]);

    const handleSend = () => {
        // 연결 상태 확인 추가
        if (!message.trim() || !stompClient.current || !isConnected) return;
        
        const payload = {
            type: 'TEXT',
            roomId: roomId,
            senderId: myCardId,
            message: message.trim(),
        };

        try {
            stompClient.current.publish({
                destination: '/pub/chat/message',
                body: JSON.stringify(payload),
            });
            setMessage('');
        } catch (error) {
            console.error('[Chat] 전송 실패:', error);
        }
    };

    // ChatDetail.tsx 내부 formatTime 함수 수정 (문자열 직접 파싱)
    const formatTime = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            // chat.html처럼 서버가 준 문자열 그대로를 신뢰하여 파싱합니다.
            // 예: "2026-02-04T13:15:30.755" (KST 시간)
            
            // T 기준으로 시간 부분 추출
            const timePart = dateStr.includes('T') ? dateStr.split('T')[1] : dateStr;
            // "13:15:30..." -> ["13", "15"]
            const [hStr, mStr] = timePart.split(':');
            
            let hour = parseInt(hStr, 10);
            const minute = parseInt(mStr, 10);
            
            if (isNaN(hour) || isNaN(minute)) return '';

            const ampm = hour >= 12 ? '오후' : '오전';
            const displayHour = hour % 12 || 12;
            const displayMinute = minute < 10 ? `0${minute}` : minute;

            return `${ampm} ${displayHour}:${displayMinute}`;
        } catch (e) {
            console.error('[Time Error]', e);
            return '';
        }
    };

    if (loading) {
        return (
            <View style={[styles.container, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            style={[styles.container, { flex: 1 }]}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            {/* 헤더 */}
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
                <View style={{ width: 24 }} />
            </View>

            {/* 메시지 리스트 */}
            <ScrollView
                ref={scrollRef}
                style={styles.messageList}
                contentContainerStyle={styles.messageListContent}
            >
                {messages.map((msg, index) => {
                    // 이전 메시지와 같은 보낸 사람인지 확인 (프로필/이름 표시 여부 결정)
                    // 조건: 인덱스가 0보다 크고, 이름이 같으며, "나/상대방" 여부도 같아야 함 (중요)
                    const isSameSender = index > 0 
                        && messages[index - 1].senderName === msg.senderName 
                        && messages[index - 1].isMe === msg.isMe;
                    
                    return (
                        <View
                            key={`${msg.messageId}_${index}`}
                            style={[
                                styles.messageRow,
                                { alignItems: 'flex-start' }, // 아바타 상단 정렬
                                msg.isMe ? styles.myMessageRow : styles.theirMessageRow,
                            ]}
                        >
                            {/* 상대방일 때만 프로필 이미지 표시 */}
                            {!msg.isMe && (
                                <View style={[styles.avatar, { opacity: isSameSender ? 0 : 1 }]}>
                                    <Text style={styles.avatarText}>{msg.senderName.slice(0,1)}</Text>
                                </View>
                            )}


                            <View style={styles.messageContentContainer}>
                                {/* 이름 표시: 상대방이면서, 이전 메시지와 다른 사람이거나 첫 메시지일 때 */}
                                {!msg.isMe && !isSameSender && (
                                    <Text style={styles.senderName}>{msg.senderName}</Text>
                                )}

                                <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: msg.isMe ? 'flex-end' : 'flex-start' }}>
                                    {/* 내 메시지일 경우 시간이 왼쪽에 옴 */}
                                    {msg.isMe && (
                                        <Text style={styles.messageTime}>
                                            {formatTime(msg.createdAt)}
                                        </Text>
                                    )}

                                    <View style={[
                                        styles.messageBubble,
                                        msg.isMe ? styles.myMessageBubble : styles.theirMessageBubble
                                    ]}>
                                        <Text style={styles.messageText}>
                                            {msg.content}
                                        </Text>
                                    </View>

                                    {/* 상대 메시지일 경우 시간이 오른쪽에 옴 */}
                                    {!msg.isMe && (
                                        <Text style={styles.messageTime}>
                                            {formatTime(msg.createdAt)}
                                        </Text>
                                    )}
                                </View>
                            </View>
                        </View>
                    );
                })}


                <View style={{ height: 10 }} />
            </ScrollView>

            {/* 입력창 */}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.attachButton}>
                    <Feather name="plus" size={24} color="#9ca3af" />
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="메시지를 입력하세요"
                    placeholderTextColor="#6b7280"
                    multiline
                    maxLength={1000}
                    editable={isConnected} 
                />
                <TouchableOpacity
                    style={[styles.sendButton, (!message.trim() || !isConnected) && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={!message.trim() || !isConnected}
                >
                    <Feather name="arrow-up" size={20} color="#ffffff" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );

}
