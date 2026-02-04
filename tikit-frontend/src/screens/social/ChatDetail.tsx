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
                
                debug: (str) => { /* console.log(str) */ },
                
                onConnect: () => {
                    console.log('[Chat] ✅ 연결 성공 (SockJS)');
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
                     console.error('[Chat] ❌ 소켓 에러:', event);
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
                try {
                    stompClient.current.deactivate();
                } catch (e) {
                    console.warn('[Chat] 종료 중 에러:', e);
                }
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

    const formatTime = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleTimeString('ko-KR', { 
                hour: '2-digit', 
                minute: '2-digit',
                timeZone: 'Asia/Seoul' // 한국 시간대 강제 적용
            });
        } catch {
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
                    <Feather name="arrow-left" size={24} color="#FFFFFF" />
                </TouchableOpacity>
                <View style={styles.headerInfo}>
                    <Text style={styles.headerName}>{roomName}</Text>
                    {/* 연결 상태 표시 (옵션) */}
                    <View style={{ 
                        width: 8, height: 8, borderRadius: 4, 
                        backgroundColor: isConnected ? '#4ADE80' : '#EF4444',
                        marginLeft: 8 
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
                {messages.map((msg, index) => (
                    <View
                        key={`${msg.messageId}_${index}`}
                        style={[
                            styles.messageBubble,
                            msg.isMe ? styles.myMessage : styles.theirMessage,
                        ]}
                    >
                        {!msg.isMe && (
                            <Text style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 4 }}>
                                {msg.senderName}
                            </Text>
                        )}
                        <Text style={[styles.messageText, msg.isMe && styles.myMessageText]}>
                            {msg.content}
                        </Text>
                        <Text style={[styles.messageTime, msg.isMe && styles.myMessageTime]}>
                            {formatTime(msg.createdAt)}
                        </Text>
                    </View>
                ))}
            </ScrollView>

            {/* 입력창 */}
            <View style={styles.inputContainer}>
                <TouchableOpacity style={styles.attachButton}>
                    <Feather name="plus" size={24} color="#9CA3AF" />
                </TouchableOpacity>
                <TextInput
                    style={styles.input}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="메시지를 입력하세요..."
                    placeholderTextColor="#6B7280"
                    multiline
                    maxLength={500}
                    editable={isConnected} // 연결되기 전에는 입력 불가 (선택사항)
                />
                <TouchableOpacity
                    style={[styles.sendButton, (!message.trim() || !isConnected) && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={!message.trim() || !isConnected}
                >
                    <Feather name="send" size={20} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

