import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { cardDetailStyles as styles } from '@/styles/screens/cards/cardDetail.styles';

import { PlaceSearchModal } from '@/components/modals/PlaceSearchModal';
import { IssuePassModal } from '@/components/modals/IssuePassModal';
import { UserInfo } from '@/hooks/legacy/useAuth';

interface CardDetailProps {
  card: BusinessCard;
  onBack: () => void;
  onUpdate?: (card: any) => void;
  userInfo?: UserInfo | null; // Optional because it might not be passed in some contexts (though it should be for this feature)
  accessToken?: string | null;
}

export function CardDetail({ card, onBack, onUpdate, userInfo, accessToken }: CardDetailProps) {
  // BusinessCard vs MyCard/WalletCard 필드 호환성 처리
  const rawCard = card as any;
  const safeCard = {
    ...card,
    name: rawCard.name || rawCard.nickname || '',
    company: rawCard.company || rawCard.organization || '',
    position: rawCard.position || '',
    email: rawCard.email || rawCard.cardEmail || '',
    phone: rawCard.phone || rawCard.personPhone || '',
    notes: rawCard.notes || rawCard.memo || '',
    // 위치 정보 분리: 명함 주소 vs 교환 장소
    cardAddress: rawCard.address || '', // 명함에 기재된 회사/개인 주소
    meetAddress: rawCard.meetPlaceAddr || rawCard.location?.address || '', // 만난 장소
  };

  const [memo, setMemo] = useState(safeCard.notes || '');
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeData, setPlaceData] = useState<{ name: string; address: string; lat: number; lng: number } | null>(null);

  // Admin Pass Modal State
  const [showPassModal, setShowPassModal] = useState(false);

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
        <Text style={styles.title}></Text>
        <TouchableOpacity
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          onPress={() => {
            if (onUpdate) {
              onUpdate({
                ...card,
                notes: memo,
                // @ts-ignore: 타입 호환성 문제 임시 해결
                meetLat: placeData?.lat,
                meetLng: placeData?.lng,
                meetPlaceAddr: placeData?.address,
                location: placeData ? { address: placeData.address, lat: placeData.lat, lng: placeData.lng } : (card as any).location
              });
              Alert.alert('저장 완료', '명함 정보가 성공적으로 저장되었습니다.');
            }
          }}
        >
          <Feather name="check" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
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
            {safeCard.cardAddress ? (
              <View style={styles.infoRow}>
                <Feather name="map-pin" size={18} color="#FFFFFF" />
                <Text style={styles.infoText}>{safeCard.cardAddress}</Text>
              </View>
            ) : null}
          </View>
        </View>

        {/* 교환 정보 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="calendar" size={18} color="#FFFFFF" />
            <Text style={styles.sectionTitle}>교환 정보</Text>
          </View>

          <View style={styles.infoRowSpaceBetween}>
            <Text style={styles.rowLabel}>교환 일시</Text>
            <Text style={styles.rowValue}>{formatExchangeDate(card.meetAt)}</Text>
          </View>

          <View style={[styles.infoRowSpaceBetween, { marginBottom: 0 }]}>
            <Text style={styles.rowLabel}>장소</Text>
            <TouchableOpacity onPress={() => setShowPlaceModal(true)}>
              <Text style={styles.rowValue}>
                {placeData?.name || safeCard.meetAddress || '장소 정보 없음'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 메모 */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Feather name="message-square" size={18} color="#FFFFFF" />
            <Text style={styles.sectionTitle}>메모</Text>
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

        {/* 명함 정보 수정하기 버튼 제거됨 */}
        <View style={styles.buttonContainer}>
          {/* [Demo Mode] 항상 노출 - 임시 출입증 발급 (Full Width) */}
          {accessToken && (
            <TouchableOpacity
              style={[
                styles.editButton,
                { backgroundColor: '#10B981', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }
              ]}
              onPress={() => setShowPassModal(true)}
            >
              <Feather name="shield" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
              <Text style={styles.editButtonText}>임시 출입증 발급</Text>
            </TouchableOpacity>
          )}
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

      {/* Admin Pass Modal */}
      {showPassModal && accessToken && (
        <IssuePassModal
          visible={showPassModal}
          onClose={() => setShowPassModal(false)}
          targetUserName={safeCard.name}
          targetUserId={undefined} // Backend does not support userId yet, will rely on manual input in modal
          targetCardId={card.cardId}
          accessToken={accessToken}
        />
      )}
    </View>
  );
}

