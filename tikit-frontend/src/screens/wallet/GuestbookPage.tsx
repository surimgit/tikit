import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { guestbookPageStyles as styles } from '@/styles/screens/other/guestbookPage.styles';

interface GuestbookMessage {
  id: string;
  name: string;
  message: string;
  timestamp: string;
  initial: string;
}

interface GuestbookPageProps {
  messages?: GuestbookMessage[];
  primaryColor?: string;
}

export function GuestbookPage({ messages = [], primaryColor = '#6366F1' }: GuestbookPageProps) {
  // 더미 데이터
  const dummyMessages: GuestbookMessage[] = __DEV__ ? [
    {
      id: '1',
      name: '김민준',
      message: '항상 프로젝트에서 많이 배워가고 있어요! 감사합니다 😊',
      timestamp: '2월 전',
      initial: '김',
    },
    {
      id: '2',
      name: '이서윤',
      message: '같이 일하면서 정말 많은 영감을 받았어요. 다음에도 함께해요!',
      timestamp: '5월 전',
      initial: '이',
    },
    {
      id: '3',
      name: '박지훈',
      message: '회의 때 아이디어 정말 좋았습니다!',
      timestamp: '1주 전',
      initial: '박',
    },
    {
      id: '4',
      name: '최예진',
      message: '항상 긍정적인 에너지 감사합니다!',
      timestamp: '3주 전',
      initial: '최',
    },
    {
      id: '5',
      name: '정하준',
      message: '함께 일해서 즐거웠습니다. 또 볼 날을 기대할게요!',
      timestamp: '1개월 전',
      initial: '정',
    },
  ] : messages;

  return (
    <View style={styles.container}>
      {/* 헤더 영역 */}
      <View style={[styles.header, { backgroundColor: primaryColor }]}>
        <View style={styles.headerIcon}>
          <Feather name="message-circle" size={32} color="#FFFFFF" />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.headerTitle}>방명록</Text>
          <Text style={styles.headerSubtitle}>{dummyMessages.length}개의 메시지</Text>
        </View>
      </View>

      {/* 메시지 목록 */}
      <ScrollView 
        style={styles.messageList}
        showsVerticalScrollIndicator={false}
        directionalLockEnabled={true}
        scrollEnabled={true}
      >
        {dummyMessages.map((msg, index) => (
          <View 
            key={msg.id} 
            style={[
              styles.messageItem,
              index === dummyMessages.length - 1 && styles.lastMessageItem
            ]}
          >
            {/* 아바타 */}
            <View style={[styles.avatar, { backgroundColor: primaryColor }]}>
              <Text style={styles.avatarText}>{msg.initial}</Text>
            </View>

            {/* 메시지 내용 */}
            <View style={styles.messageContent}>
              <View style={styles.messageHeader}>
                <Text style={styles.messageName}>{msg.name}</Text>
                <View style={styles.timestampContainer}>
                  <Feather name="clock" size={12} color="#6B7280" />
                  <Text style={styles.timestamp}>{msg.timestamp}</Text>
                </View>
              </View>
              <Text style={styles.messageText}>{msg.message}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

