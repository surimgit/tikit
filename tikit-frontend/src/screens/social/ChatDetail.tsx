import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chatDetailStyles as styles } from '@/styles/screens/chatDetail.styles';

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

