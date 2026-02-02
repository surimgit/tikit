import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';

interface CardDetailProps {
  card: BusinessCard;
  onBack: () => void;
  onUpdate?: (card: BusinessCard) => void;
}

export function CardDetail({ card, onBack, onUpdate }: CardDetailProps) {
  const [memo, setMemo] = useState(card.notes || '');

  // 이니셜 가져오기
  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  // 교환 일시 포맷팅
  const formatExchangeDate = (date?: string | Date) => {
    if (!date) return '정보 없음';
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 오후 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.title}>명함 상세</Text>
        <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Feather name="share-2" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* 메인 카드 */}
        <View style={styles.mainCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(card.name)}</Text>
          </View>
          <Text style={styles.name}>{card.name}</Text>
          <Text style={styles.position}>{card.position}</Text>
          <Text style={styles.company}>{card.company}</Text>

          {/* 연락처 정보 */}
          <View style={styles.contactInfo}>
            {card.email && (
              <View style={styles.infoRow}>
                <Feather name="mail" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{card.email}</Text>
              </View>
            )}
            {card.phone && (
              <View style={styles.infoRow}>
                <Feather name="phone" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{card.phone}</Text>
              </View>
            )}
            {card.address && (
              <View style={styles.infoRow}>
                <Feather name="map-pin" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{card.address}</Text>
              </View>
            )}
          </View>
        </View>

        {/* 교환 정보 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="calendar" size={18} color="#FFFFFF" />
            <Text style={styles.sectionTitle}>교환 정보</Text>
          </View>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>교환 일시</Text>
              <Text style={styles.infoValue}>{formatExchangeDate(card.exchangedAt)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>장소</Text>
              <Text style={styles.infoValue}>{card.location?.address || '시작역 카페'}</Text>
            </View>
          </View>
        </View>

        {/* 태그 */}
        {card.tags && card.tags.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="tag" size={18} color="#FFFFFF" />
              <Text style={styles.sectionTitle}>태그</Text>
            </View>
            <View style={styles.tags}>
              {card.tags.map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* 메모 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="message-square" size={18} color="#FFFFFF" />
            <Text style={styles.sectionTitle}>메모</Text>
            <TouchableOpacity style={styles.voiceButton}>
              <Feather name="mic" size={16} color="#A78BFA" />
              <Text style={styles.voiceButtonText}>음성 메모</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            style={styles.memoInput}
            placeholder="메모를 추가하세요"
            placeholderTextColor="#6B7280"
            value={memo}
            onChangeText={setMemo}
            multiline
          />
        </View>

        {/* 명함 정보 수정하기 버튼 */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity 
            style={[styles.editButton, { backgroundColor: '#7C3AED' }]}
            onPress={() => {
              if (onUpdate) {
                onUpdate({ ...card, notes: memo });
                Alert.alert('수정 완료', '메모 내용이 수정되었습니다!');
              }
            }}
          >
            <Text style={styles.editButtonText}>명함 정보 수정하기</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#000000',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  mainCard: {
    backgroundColor: '#7C3AED',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  name: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  position: {
    fontSize: 16,
    color: '#FFFFFFCC',
    marginBottom: 4,
  },
  company: {
    fontSize: 14,
    color: '#FFFFFF99',
    marginBottom: 20,
  },
  contactInfo: {
    width: '100%',
    gap: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 14,
    color: '#FFFFFF',
    flex: 1,
  },
  section: {
    backgroundColor: '#2D2833',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    flex: 1,
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  infoValue: {
    fontSize: 14,
    color: '#FFFFFF',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tag: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#3B3547',
    borderRadius: 16,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A78BFA',
  },
  voiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  voiceButtonText: {
    fontSize: 12,
    color: '#A78BFA',
  },
  memoInput: {
    minHeight: 60,
    backgroundColor: '#1F1B24',
    borderRadius: 12,
    padding: 10,
    fontSize: 14,
    color: '#FFFFFF',
    textAlignVertical: 'top',
  },
  buttonContainer: {
    paddingVertical: 12,
    paddingBottom: 20,
  },
  editButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
