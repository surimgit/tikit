import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    TextInput,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    Image,
} from 'react-native';
import { chatApi } from '@/api/chatApi';
import { getAccessToken } from '@/auth/tokenStorage';
import { Client } from '@stomp/stompjs';
import * as ImagePicker from 'expo-image-picker';
import { API_BASE_URL } from '@/config/api';
import Toast from 'react-native-toast-message';

interface Message {
    id: number;
    text: string;
    type: 'TEXT' | 'IMAGE' | 'SYSTEM';
    isMe: boolean;
    time: string;
    senderName?: string;
}

interface ChatRoomScreenProps {
    route: {
        params: {
            roomId: number;
            partnerName: string;
            myCardId: number;
        };
    };
    onBack?: () => void;
}

export function ChatRoomScreen({ route, onBack }: ChatRoomScreenProps) {
    const { roomId, partnerName, myCardId } = route.params;
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(true);
    const scrollViewRef = useRef<ScrollView>(null);
    const stompClient = useRef<Client | null>(null);

    // 메시지 로드
    useEffect(() => {
        loadHistory();
        connectStomp();

        return () => {
            disconnectStomp();
        };
    }, [roomId]);

    // 메시지가 업데이트되면 스크롤 하단으로
    useEffect(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
    }, [messages]);

    const loadHistory = async () => {
        try {
            setLoading(true);

            const serverData = await chatApi.getMessages(roomId, myCardId);
            console.log('Chat Messages Data:', JSON.stringify(serverData, null, 2));

            const formattedData: Message[] = serverData.map((m: any) => ({
                id: m.id,
                text: m.message || m.content,
                type: m.type,
                isMe: m.senderId === myCardId,
                time: formatTime(m.createdAt),
                senderName: m.senderId === myCardId ? '나' : `User ${m.senderId}`,
            }));

            setMessages(formattedData);
        } catch (error) {
            console.error('메시지 로드 실패:', error);
            Toast.show({
                type: 'error',
                text1: '오류',
                text2: '메시지를 불러오는데 실패했습니다.',
            });
        } finally {
            setLoading(false);
        }
    };

    const connectStomp = async () => {
        const token = await getAccessToken();
        if (!token) return;

        const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + '/ws-stomp';

        const client = new Client({
            brokerURL: wsUrl,
            connectHeaders: { Authorization: `Bearer ${token}` },
            onConnect: () => {
                console.log('✅ 채팅방 소켓 연결 성공');

                client.subscribe(
                    `sub/chat/room/${roomId}`,
                    (msg) => {
                        const body = JSON.parse(msg.body);

                        const newMsg: Message = {
                            id: body.id || Date.now(),
                            text: body.message,
                            type: body.type,
                            isMe: body.senderId === myCardId,
                            time: formatTime(body.createdAt),
                        };

                        setMessages((prev) => [...prev, newMsg]);
                    },
                    { roomId: String(roomId) },
                );
            },
            onStompError: (frame) => {
                console.error('❌ 소켓 에러:', frame.headers['message']);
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

    const handleSendText = async () => {
        if (!message.trim() || !stompClient.current?.active) return;

        const payload = {
            type: 'TEXT',
            roomId: roomId,
            senderId: myCardId,
            message: message.trim(),
        };

        // 소켓으로 전송 (/pub/chat/message)
        stompClient.current.publish({
            destination: '/pub/chat/message',
            headers: { Authorization: `Bearer ${getAccessToken()}` },
            body: JSON.stringify(payload),
        });

        setMessage('');
    };

    const handlePickImage = async () => {
        const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (permissionResult.granted === false) {
            Toast.show({
                type: 'error',
                text1: '권한 필요',
                text2: '사진을 보내려면 갤러리 접근 권한이 필요합니다.',
            });
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            quality: 0.7,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];

            try {
                // 1. 이미지 파일 업로드
                const uploadedUrl = await chatApi.uploadImage({
                    uri: asset.uri,
                    type: asset.mimeType,
                    fileName: asset.fileName,
                });

                // 2. 받은 URL을 이미지 메시지로 소켓 전송
                if (stompClient.current?.active) {
                    const payload = {
                        type: 'IMAGE',
                        roomId: roomId,
                        senderId: myCardId,
                        message: uploadedUrl,
                    };

                    stompClient.current.publish({
                        destination: '/pub/chat/message',
                        body: JSON.stringify(payload),
                    });
                }
            } catch (error) {
                console.error('이미지 전송 실패:', error);
                Toast.show({
                    type: 'error',
                    text1: '실패',
                    text2: '이미지 전송 중 오류가 발생했습니다.',
                });
            }
        }
    };

    const formatTime = (isoString?: string) => {
        if (!isoString) return '';
        try {
            return new Intl.DateTimeFormat('ko-KR', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true,
            }).format(new Date(isoString));
        } catch {
            return '';
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: '#111827' }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        >
            <View style={[styles.header, { flexDirection: 'row', justifyContent: 'center' }]}>
                {onBack && (
                    <TouchableOpacity onPress={onBack} style={{ position: 'absolute', left: 16, zIndex: 1 }}>
                        <Text style={{ fontSize: 20, color: '#FFFFFF' }}>◀</Text>
                    </TouchableOpacity>
                )}
                <Text style={[styles.title, { color: '#FFFFFF' }]}>{partnerName}</Text>
            </View>

            <ScrollView
                ref={scrollViewRef}
                style={styles.messageList}
                contentContainerStyle={styles.messageListContent}
                onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
            >
                {loading ? (
                    <Text style={styles.infoText}>로딩 중...</Text>
                ) : messages.length === 0 ? (
                    <Text style={styles.infoText}>대화 내용이 없습니다.</Text>
                ) : (
                    messages.map((msg, index) => (
                        <View
                            key={`${msg.id}_${index}`}
                            style={[
                                styles.messageBubble,
                                msg.type === 'SYSTEM'
                                    ? styles.systemMessage
                                    : msg.isMe
                                        ? styles.myMessage
                                        : styles.theirMessage,
                            ]}
                        >
                            {msg.type === 'SYSTEM' ? (
                                <Text style={styles.systemText}>🔔 {msg.text}</Text>
                            ) : (
                                <>
                                    {/* ✅ [수정 4] 이미지 태그 에러 수정 */}
                                    {msg.type === 'IMAGE' ? (
                                        <Image source={{ uri: msg.text }} style={styles.chatImage} resizeMode="cover" />
                                    ) : (
                                        <Text style={[styles.messageText, msg.isMe && styles.myMessageText]}>
                                            {msg.text}
                                        </Text>
                                    )}
                                    <Text style={[styles.messageTime, msg.isMe && styles.myMessageTime]}>
                                        {msg.time}
                                    </Text>
                                </>
                            )}
                        </View>
                    ))
                )}
            </ScrollView>

            {/* 입력창 */}
            <View style={[styles.inputContainer, { backgroundColor: '#1F2937' }]}>
                <TouchableOpacity onPress={handlePickImage} style={styles.iconButton}>
                    <Text style={styles.iconButtonText}>📷</Text>
                </TouchableOpacity>

                <TextInput
                    style={[styles.input, { color: '#FFFFFF' }]}
                    value={message}
                    onChangeText={setMessage}
                    placeholder="메시지 입력..."
                    placeholderTextColor="#6B7280"
                    multiline
                />
                <TouchableOpacity
                    style={[styles.sendButton, !message.trim() && styles.sendButtonDisabled]}
                    onPress={handleSendText}
                    disabled={!message.trim()}
                >
                    <Text style={styles.sendButtonText}>전송</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { padding: 16, borderBottomWidth: 1, borderBottomColor: '#374151', alignItems: 'center' },
    title: { fontSize: 18, fontWeight: 'bold' },
    messageList: { flex: 1 },
    messageListContent: { padding: 16, gap: 12 },
    infoText: { color: '#9CA3AF', textAlign: 'center', marginTop: 20 },
    messageBubble: { maxWidth: '75%', padding: 12, borderRadius: 16 },
    myMessage: { alignSelf: 'flex-end', backgroundColor: '#3B82F6', borderBottomRightRadius: 4 },
    theirMessage: { alignSelf: 'flex-start', backgroundColor: '#374151', borderBottomLeftRadius: 4 },
    systemMessage: { alignSelf: 'center', backgroundColor: 'transparent', padding: 4 },
    messageText: { fontSize: 16, color: '#E5E7EB', lineHeight: 22 },
    myMessageText: { color: '#FFFFFF' },
    systemText: { color: '#9CA3AF', fontSize: 12 },
    messageTime: { fontSize: 10, color: '#9CA3AF', marginTop: 4, alignSelf: 'flex-end' },
    myMessageTime: { color: '#DBEAFE' },
    chatImage: { width: 200, height: 150, borderRadius: 10, backgroundColor: '#000' },
    inputContainer: { flexDirection: 'row', padding: 12, alignItems: 'center', gap: 8 },
    input: {
        flex: 1,
        backgroundColor: '#374151',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 10,
        maxHeight: 100,
    },
    sendButton: { backgroundColor: '#3B82F6', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10 },
    sendButtonDisabled: { opacity: 0.5 },
    sendButtonText: { color: '#FFFFFF', fontWeight: 'bold' },
    iconButton: { padding: 8 },
    iconButtonText: { fontSize: 24 },
});
