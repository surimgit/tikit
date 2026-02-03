import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
    ActivityIndicator,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Client } from '@stomp/stompjs';
import { chatApi } from '@/api/chatApi';
import { getAccessToken } from '@/auth/tokenStorage';
import { API_BASE_URL } from '@/config/api';
import { chatDetailStyles as styles } from '@/styles/chatDetail.styles';

interface Message {
    id: number;
    text: string;
    senderName: string;
    isMe: boolean;
    time: string;
    type?: 'TEXT' | 'IMAGE' | 'SYSTEM';
}

interface ChatDetailProps {
    roomId: number;
    myCardId: number; // 필수
    roomName?: string;
    onBack: () => void;
}

export function ChatDetail({ roomId, myCardId, roomName = '채팅', onBack }: ChatDetailProps) {
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const [connected, setConnected] = useState(false);

    const scrollViewRef = useRef<ScrollView>(null);
    const stompClient = useRef<Client | null>(null);

    // 1. 진입 시: 과거 내역 로드 + 소켓 연결
    useEffect(() => {
        loadHistory();
        connectStomp();

        return () => {
            disconnectStomp();
        };
    }, [roomId]);

    // 📜 과거 대화 가져오기
    const loadHistory = async () => {
        try {
            setLoading(true);
            const serverData = await chatApi.getMessages(roomId, myCardId);
            const list = Array.isArray(serverData) ? serverData : [];

            const formatted: Message[] = list.map((m: any) => ({
                id: m.id || Math.random(),
                text: m.message || '',
                senderName: m.senderName || '알 수 없음',
                isMe: Number(m.senderId) === Number(myCardId),
                time: new Date(m.createdAt).toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                type: m.type || 'TEXT',
            }));

            setMessages(formatted);
        } catch (e) {
            console.error('내역 로드 실패', e);
        } finally {
            setLoading(false);
        }
    };

    // 🔌 소켓 연결
    const connectStomp = async () => {
        const token = await getAccessToken();
        if (!token) return;

        const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws-stomp';
        const client = new Client({
            brokerURL: wsUrl,
            connectHeaders: { Authorization: `Bearer ${token}` },
            forceBinaryWSFrames: true,
            appendMissingNULLonIncoming: true,
            onConnect: () => {
                console.log('✅ 채팅방 소켓 연결됨');
                setConnected(true);
                // 구독
                client.subscribe(`/sub/chat/room/${roomId}`, (msg) => {
                    const body = JSON.parse(msg.body);
                    const newMsg: Message = {
                        id: body.id || Date.now(),
                        text: body.message,
                        senderName: body.senderName || '알 수 없음',
                        isMe: Number(body.senderId) === Number(myCardId),
                        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
                        type: body.type || 'TEXT',
                    };
                    setMessages((prev) => [...prev, newMsg]);
                });
            },
            onStompError: (frame) => {
                console.error('❌ 소켓 STOMP 에러', frame.headers['message']);
            },
            onWebSocketError: (event) => {
                console.error('❌ 소켓 웹소켓 에러', event);
            },
            onDisconnect: () => {
                console.log('🔌 소켓 연결 해제됨');
                setConnected(false);
            },
        });

        client.activate();
        stompClient.current = client;
    };

    const disconnectStomp = () => {
        if (stompClient.current?.active) {
            stompClient.current.deactivate();
        }
    };

    // 🚀 메시지 전송 (Socket)
    const handleSend = () => {
        if (!message.trim()) return;

        if (stompClient.current?.connected) {
            const payload = {
                roomId: roomId,
                senderId: myCardId,
                message: message.trim(),
                type: 'TEXT',
            };

            stompClient.current.publish({
                destination: '/pub/chat/message',
                body: JSON.stringify(payload),
            });
            setMessage('');
        } else {
            Alert.alert('연결 대기 중', '채팅 서버와 연결 중입니다. 잠시 후 다시 시도해주세요.');
        }
    };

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
                    <Text style={styles.headerName}>
                        {roomName}{' '}
                        <Text style={{ fontSize: 12, color: connected ? '#4ADE80' : '#EF4444' }}>
                            {connected ? '●' : '○'}
                        </Text>
                    </Text>
                </View>
                <View style={{ width: 24 }} />
            </View>

            {/* 메시지 리스트 */}
            <ScrollView
                ref={scrollViewRef}
                style={[styles.messageList, { flex: 1 }]}
                contentContainerStyle={styles.messageListContent}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: false })}
            >
                {loading ? (
                    <ActivityIndicator color="#aaa" style={{ marginTop: 20 }} />
                ) : messages.length === 0 ? (
                    <Text style={{ color: '#aaa', textAlign: 'center', marginTop: 20 }}>대화 내용이 없습니다.</Text>
                ) : (
                    messages.map((msg, idx) => {
                        if (msg.type === 'SYSTEM') {
                            return (
                                <View key={msg.id || idx} style={{ alignItems: 'center', marginVertical: 12 }}>
                                    <View
                                        style={{
                                            backgroundColor: '#E5E7EB',
                                            borderRadius: 20,
                                            paddingHorizontal: 14,
                                            paddingVertical: 6,
                                        }}
                                    >
                                        <Text style={{ fontSize: 12, color: '#4B5563', fontWeight: '500' }}>
                                            {msg.text}
                                        </Text>
                                    </View>
                                </View>
                            );
                        }

                        return (
                            <View
                                key={msg.id || idx}
                                style={{
                                    width: '100%',
                                    marginBottom: 10,
                                    alignItems: msg.isMe ? 'flex-end' : 'flex-start',
                                    paddingHorizontal: 10,
                                }}
                            >
                                {!msg.isMe && (
                                    <Text style={{ fontSize: 12, color: '#666', marginBottom: 2, marginLeft: 4 }}>
                                        {msg.senderName}
                                    </Text>
                                )}
                                <View style={[styles.messageBubble, msg.isMe ? styles.myMessage : styles.theirMessage]}>
                                    <Text style={[styles.messageText, msg.isMe && styles.myMessageText]}>
                                        {msg.text}
                                    </Text>
                                    <Text style={[styles.messageTime, msg.isMe && styles.myMessageTime]}>
                                        {msg.time}
                                    </Text>
                                </View>
                            </View>
                        );
                    })
                )}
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
                />
                <TouchableOpacity
                    style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
                    onPress={handleSend}
                    disabled={!message.trim()}
                >
                    <Feather name="send" size={20} color="#FFFFFF" />
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}
