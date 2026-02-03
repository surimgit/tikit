import React, { useState, useEffect, useRef, useCallback } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatDetailStyles as styles } from '@/styles/screens/chat/chatDetail.styles';
import { getChatMessages, sendChatMessage } from '@/services/chat';
import type { ChatRoomMessageItem } from '@/types/chat';

interface ChatDetailProps {
  roomId: number;
  roomName?: string;
  roomCompany?: string;
  onBack: () => void;
  accessToken?: string;
  myUserId?: number;
}

export function ChatDetail({ roomId, roomName = '채팅', roomCompany, onBack, accessToken, myUserId }: ChatDetailProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<ChatRoomMessageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef<ScrollView>(null);

  const loadMessages = useCallback(async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    try {
      const res = await getChatMessages(accessToken, roomId);
      if (res.success && res.data) {
        setMessages(Array.isArray(res.data) ? res.data : []);
      }
    } catch (e) {
      console.error('[ChatDetail] 메시지 조회 실패:', e);
    } finally {
      setLoading(false);
    }
  }, [accessToken, roomId]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    // 새 메시지 추가될 때 스크롤
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages.length]);

  const handleSend = async () => {
    if (!message.trim() || !accessToken) return;

    const text = message.trim();
    setMessage('');

    try {
      const res = await sendChatMessage(accessToken, roomId, text);
      if (res.success && res.data) {
        setMessages(prev => [...prev, {
          messageId: res.data!.id ?? Date.now(),
          roomId: res.data!.roomId ?? roomId,
          senderId: res.data!.senderId ?? (myUserId ?? 0),
          message: res.data!.message ?? text,
          type: res.data!.type ?? 'TEXT',
          createdAt: res.data!.createdAt ?? new Date().toISOString(),
        }]);
      }
    } catch (e) {
      console.error('[ChatDetail] 메시지 전송 실패:', e);
    }
  };

  const formatTime = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const isMyMessage = (senderId: number) => {
    return myUserId != null && senderId === myUserId;
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={100}
    >
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{roomName}</Text>
          {roomCompany && <Text style={styles.headerCompany}>{roomCompany}</Text>}
        </View>
        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Feather name="more-vertical" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      {/* 메시지 리스트 */}
      <ScrollView
        ref={scrollRef}
        style={styles.messageList}
        contentContainerStyle={styles.messageListContent}
      >
        {messages.map((msg) => {
          const mine = isMyMessage(msg.senderId);
          return (
            <View
              key={msg.messageId}
              style={[
                styles.messageBubble,
                mine ? styles.myMessage : styles.theirMessage,
              ]}
            >
              <Text style={[styles.messageText, mine && styles.myMessageText]}>
                {msg.message}
              </Text>
              <Text style={[styles.messageTime, mine && styles.myMessageTime]}>
                {formatTime(msg.createdAt)}
              </Text>
            </View>
          );
        })}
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
