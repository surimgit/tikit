import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { getChatMessages, sendChatMessage } from '@/services/chat';
import { getAccessToken } from '@/auth/tokenStorage';

interface Message {
  id: number;
  text: string;
  isMe: boolean;
  time: string;
}

interface ChatRoomScreenProps {
  route: {
    params: {
      roomId: number;
      partnerName: string;
    };
  };
}

export function ChatRoomScreen({ route }: ChatRoomScreenProps) {
  const { roomId, partnerName } = route.params;
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef<ScrollView>(null);

  // 메시지 로드
  useEffect(() => {
    loadMessages();
  }, [roomId]);

  // 메시지가 업데이트되면 스크롤 하단으로
  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const token = await getAccessToken();
      const res = await getChatMessages(token!, roomId);
      if (!res.success) {
        Alert.alert('오류', res.message || '메시지를 불러오는데 실패했습니다.');
        return;
      }
      const serverData = res.data ?? [];

      const formattedData: Message[] = serverData.map((m: any) => ({
        id: m.messageId,
        text: m.message,
        isMe: false, // TODO: 실제 userId 비교 필요
        time: new Date(m.createdAt).toLocaleTimeString('ko-KR', {
          hour: '2-digit',
          minute: '2-digit'
        }),
      }));

      setMessages(formattedData);
    } catch (error) {
      console.error('메시지 로드 실패:', error);
      Alert.alert('오류', '메시지를 불러오는데 실패했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;

    const tempMsg: Message = {
      id: Date.now(),
      text: message.trim(),
      isMe: true,
      time: new Date().toLocaleTimeString('ko-KR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
    };

    setMessages(prev => [...prev, tempMsg]);
    const messageToSend = message;
    setMessage('');

    try {
      const token = await getAccessToken();
      await sendChatMessage(token!, roomId, messageToSend);
    } catch (error) {
      console.error('메시지 전송 실패:', error);
      Alert.alert('오류', '메시지 전송에 실패했습니다.');
      // 실패시 메시지 제거
      setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
      setMessage(messageToSend);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: '#111827' }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>{partnerName}</Text>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.messageList} 
        contentContainerStyle={styles.messageListContent}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        {loading ? (
          <Text style={{ color: '#9CA3AF', textAlign: 'center', marginTop: 20 }}>
            메시지를 불러오는 중...
          </Text>
        ) : messages.length === 0 ? (
          <Text style={{ color: '#9CA3AF', textAlign: 'center', marginTop: 20 }}>
            메시지가 없습니다. 첫 메시지를 보내보세요!
          </Text>
        ) : (
          messages.map((msg) => (
            <View
              key={msg.id}
              style={[
                styles.messageBubble,
                msg.isMe ? styles.myMessage : styles.theirMessage,
              ]}
            >
              <Text style={[styles.messageText, msg.isMe && styles.myMessageText]}>
                {msg.text}
              </Text>
              <Text style={[styles.messageTime, msg.isMe && styles.myMessageTime]}>
                {msg.time}
              </Text>
            </View>
          ))
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: '#1F2937' }]}>
        <TextInput
          style={[styles.input, { color: '#FFFFFF' }]}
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
          <Text style={styles.sendButtonText}>전송</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// 스타일은 그대로 사용!
const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#1F2937' },
  title: { fontSize: 24, fontWeight: 'bold' },
  messageList: { flex: 1 },
  messageListContent: { padding: 16, gap: 12 },
  messageBubble: { maxWidth: '75%', padding: 12, borderRadius: 16, marginBottom: 8 },
  myMessage: { alignSelf: 'flex-end', backgroundColor: '#3B82F6' },
  theirMessage: { alignSelf: 'flex-start', backgroundColor: '#374151' },
  messageText: { fontSize: 16, color: '#E5E7EB', marginBottom: 4 },
  myMessageText: { color: '#FFFFFF' },
  messageTime: { fontSize: 11, color: '#9CA3AF' },
  myMessageTime: { color: '#DBEAFE' },
  inputContainer: { flexDirection: 'row', padding: 16, gap: 12, borderTopWidth: 1, borderTopColor: '#374151' },
  input: { flex: 1, backgroundColor: '#374151', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, fontSize: 16, maxHeight: 100 },
  sendButton: { backgroundColor: '#3B82F6', borderRadius: 20, paddingHorizontal: 20, justifyContent: 'center' },
  sendButtonDisabled: { opacity: 0.5 },
  sendButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});