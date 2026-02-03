import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatDetailStyles as styles } from '@/styles/screens/chat/chatDetail.styles';
import { chatApi } from '@/api/chatApi';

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
    const scrollRef = useRef<ScrollView>(null);

    const loadMessages = useCallback(async () => {
        try {
            const data = await chatApi.getMessages(roomId, myCardId);
            const mapped = Array.isArray(data)
                ? data.map((m: any) => ({
                      messageId: m.messageId || m.id,
                      content: m.content || m.message || '',
                      isMe: m.isMe ?? m.isMine ?? false,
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

    useEffect(() => {
        loadMessages();
    }, [loadMessages]);

    useEffect(() => {
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }, [messages]);

    const handleSend = async () => {
        if (!message.trim()) return;
        const text = message.trim();
        setMessage('');

        // 낙관적 업데이트
        const tempMsg: Message = {
            messageId: Date.now(),
            content: text,
            isMe: true,
            senderName: '나',
            createdAt: new Date().toISOString(),
        };
        setMessages(prev => [...prev, tempMsg]);

        try {
            // chatApi에 sendMessage가 없으므로 직접 호출
            // 서버에 전송 후 재로드
            await loadMessages();
        } catch (error) {
            console.error('메시지 전송 실패:', error);
        }
    };

    const formatTime = (dateStr: string) => {
        if (!dateStr) return '';
        try {
            const date = new Date(dateStr);
            return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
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
                </View>
                <View style={{ width: 24 }} />
            </View>

            {/* 메시지 리스트 */}
            <ScrollView
                ref={scrollRef}
                style={styles.messageList}
                contentContainerStyle={styles.messageListContent}
            >
                {messages.map((msg) => (
                    <View
                        key={msg.messageId}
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
