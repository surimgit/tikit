import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { cardDetailStyles as styles } from '@/styles/screens/cards/cardDetail.styles';

import { PlaceSearchModal } from '@/components/modals/PlaceSearchModal';

interface CardDetailProps {
  card: BusinessCard;
  onBack: () => void;
  onUpdate?: (card: BusinessCard) => void;
}

export function CardDetail({ card, onBack, onUpdate }: CardDetailProps) {
  // BusinessCard vs MyCard/WalletCard 필드 호환성 처리
  const safeCard = {
    ...card,
    name: card.name || (card as any).nickname || '',
    company: card.company || (card as any).organization || '',
    position: card.position || '',
    email: card.email || (card as any).cardEmail || '',
    phone: card.phone || (card as any).personPhone || '',
    tags: card.tags || (card as any).tag || [],
    notes: card.notes || (card as any).memo || '',
    // 위치 정보 초기화
    address: (card as any).meetPlaceAddr || card.location?.address || '',
  };

  const [memo, setMemo] = useState(safeCard.notes || '');
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeData, setPlaceData] = useState<{ name: string; address: string; lat: number; lng: number } | null>(null);

  // 이니셜 가져오기
  const getInitials = (name?: string) => {
    if (!name) return '?';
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

      <ScrollView style={styles.content} contentContainerStyle={{ flexGrow: 1 }}>
        {/* 메인 카드 */}
        <View style={styles.mainCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(safeCard.name)}</Text>
          </View>
          <Text style={styles.name}>{safeCard.name}</Text>
          <Text style={styles.position}>{safeCard.position}</Text>
          <Text style={styles.company}>{safeCard.company}</Text>

          {/* 연락처 정보 */}
          <View style={styles.contactInfo}>
            {safeCard.email ? (
              <View style={styles.infoRow}>
                <Feather name="mail" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{safeCard.email}</Text>
              </View>
            ) : null}
            {safeCard.phone ? (
              <View style={styles.infoRow}>
                <Feather name="phone" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{safeCard.phone}</Text>
              </View>
            ) : null}
            {safeCard.address && (
              <View style={styles.infoRow}>
                <Feather name="map-pin" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{safeCard.address}</Text>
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
              <Text style={styles.infoValue}>{formatExchangeDate(safeCard.exchangedAt || (safeCard as any).occurredAt)}</Text>
            </View>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>장소</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.infoValue, { flex: 1 }]}>
                  {placeData ? placeData.name : (safeCard.address || '장소 정보 없음')}
                </Text>
                <TouchableOpacity onPress={() => setShowPlaceModal(true)} style={{ marginLeft: 8 }}>
                  <Feather name="edit-2" size={16} color="#A78BFA" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* 태그 */}
        {safeCard.tags && (Array.isArray(safeCard.tags) ? safeCard.tags.length > 0 : String(safeCard.tags).length > 0) && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Feather name="tag" size={18} color="#FFFFFF" />
              <Text style={styles.sectionTitle}>태그</Text>
            </View>
            <View style={styles.tags}>
              {(Array.isArray(safeCard.tags) ? safeCard.tags : String(safeCard.tags).split(',')).map((tag, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{tag.trim()}</Text>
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
                onUpdate({
                  ...card,
                  notes: memo,
                  // @ts-ignore: 타입 호환성 문제 임시 해결 (실제 API 필드명에 맞춤)
                  meetLat: placeData?.lat,
                  meetLng: placeData?.lng,
                  meetPlaceAddr: placeData?.address,
                  // 구버전 필드 호환성
                  location: placeData ? { address: placeData.address, lat: placeData.lat, lng: placeData.lng } : card.location
                });
                Alert.alert('수정 완료', '명함 정보가 수정되었습니다!');
              }
            }}
          >
            <Text style={styles.editButtonText}>명함 정보 수정하기</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <PlaceSearchModal
        visible={showPlaceModal}
        onClose={() => setShowPlaceModal(false)}
        onSelect={(place: { name: string; address: string; lat: number; lng: number }) => {
          setPlaceData(place);
          Alert.alert('장소 선택', `${place.name}으로 장소가 변경되었습니다.`);
        }}
      />
    </View>
  );
}

