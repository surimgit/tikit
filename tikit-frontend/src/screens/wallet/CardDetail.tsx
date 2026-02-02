import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { cardDetailStyles as styles } from '@/styles/screens/cardDetail.styles';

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

