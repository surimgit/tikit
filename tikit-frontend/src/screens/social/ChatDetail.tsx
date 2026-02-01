import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';

interface Message {
  id: number;
  text: string;
  isMe: boolean;
  time: string;
}

interface ChatDetailProps {
  roomId: number;
  roomName?: string;
  roomCompany?: string;
  onBack: () => void;
}

export function ChatDetail({ roomId, roomName = '채팅', roomCompany, onBack }: ChatDetailProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>(__DEV__ ? [
    { id: 1, text: '안녕하세요! 명함 교환 감사합니다.', isMe: false, time: '10:30' },
    { id: 2, text: '네, 반갑습니다!', isMe: true, time: '10:31' },
    { id: 3, text: '혹시 다음 주에 미팅 가능하신가요?', isMe: false, time: '10:32' },
    { id: 4, text: '네, 다음 주에 미팅 가능해요!', isMe: true, time: '10:35' },
  ] : []);

  const handleSend = () => {
    if (!message.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      text: message,
      isMe: true,
      time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, newMessage]);
    setMessage('');

    // 자동 응답 (개발 중)
    setTimeout(() => {
      const botReply: Message = {
        id: messages.length + 2,
        text: '메시지를 받았습니다. 곧 답변 드리겠습니다!',
        isMe: false,
        time: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, botReply]);
    }, 1000);
  };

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
        style={styles.messageList} 
        contentContainerStyle={styles.messageListContent}
        ref={(ref) => ref?.scrollToEnd({ animated: true })}
      >
        {messages.map((msg) => (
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#000000',
    borderBottomWidth: 1,
    borderBottomColor: '#2D2833',
  },
  headerInfo: {
    flex: 1,
    alignItems: 'center',
  },
  headerName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerCompany: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 2,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    padding: 16,
    gap: 12,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  myMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#7C3AED',
  },
  theirMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#2D2833',
  },
  messageText: {
    fontSize: 16,
    color: '#E5E7EB',
    marginBottom: 4,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  messageTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  myMessageTime: {
    color: '#FFFFFFCC',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    backgroundColor: '#2D2833',
    borderTopWidth: 1,
    borderTopColor: '#3B3547',
  },
  attachButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3B3547',
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#3B3547',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    color: '#FFFFFF',
    maxHeight: 100,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
