import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert, Animated } from 'react-native';
import { fetchWalletCardHistory } from '@/api/card';
import { CardHistoryResponse } from '@/types/history';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { cardDetailStyles as styles } from '@/styles/screens/cards/cardDetail.styles';

import { PlaceSearchModal } from '@/components/modals/PlaceSearchModal';
import { IssuePassModal } from '@/components/modals/IssuePassModal';
import { UserInfo } from '@/hooks/legacy/useAuth';
import PhoneCallButton from '@/components/PhoneCallButton';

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
    isPublic: rawCard.isPublic,
  };

  const [memo, setMemo] = useState(safeCard.notes || '');
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeData, setPlaceData] = useState<{ name: string; address: string; lat: number; lng: number } | null>(null);

  // Admin Pass Modal State
  const [showPassModal, setShowPassModal] = useState(false);

  // Flip & History State
  const [isFlipped, setIsFlipped] = useState(false);
  const [timelineHistory, setTimelineHistory] = useState<CardHistoryResponse[]>([]);
  
  // Animation Values
  const flipAnim = React.useRef(new Animated.Value(0)).current;
  const currentVal = React.useRef(0);

  // Load History
  React.useEffect(() => {
    const loadHistory = async () => {
        if (!card.cardId || !accessToken) return;

        if (safeCard.isPublic === false) {
            return;
      }
      
        try {
            const historyData = await fetchWalletCardHistory(accessToken, card.cardId);
            setTimelineHistory(historyData);
        } catch (err) {
            console.error('Failed to load card history:', err);
        }
    };
    loadHistory();
  }, [card.cardId, accessToken]);

  const flipTo = (nextVal: number) => {
    Animated.spring(flipAnim, {
      toValue: nextVal,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    currentVal.current = nextVal;
    
    // 180도의 홀수 배수일 때 뒤집힌 상태
    const isBackVisible = (nextVal / 180) % 2 === 1;
    setIsFlipped(isBackVisible);
  };

  const frontInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  const frontAnimatedStyle = {
    transform: [{ rotateY: frontInterpolate }],
  };

  const backAnimatedStyle = {
    transform: [{ rotateY: backInterpolate }],
  };

  // Helper Functions
  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.charAt(0).toUpperCase();
  };

  const formatExchangeDate = (date?: string | Date) => {
    if (!date) return '정보 없음';
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 오후 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  const getFieldNameKR = (field: string) => {
    const map: Record<string, string> = {
      nickname: '이름',
      cardEmail: '이메일',
      personPhone: '휴대폰 번호',
      companyPhone: '회사 전화',
      faxNum: '팩스',
      position: '직책',
      organization: '소속',
      address: '주소',
      webUrl: '웹사이트',
      introduction: '자기소개',
      profileImageUrl: '프로필 이미지',
      designTemplate: '디자인',
      isPublic: '공개 여부'
    };
    return map[field] || field;
  };

  const getDescription = (item: CardHistoryResponse) => {
    const field = getFieldNameKR(item.fieldName);
    if (item.fieldName === 'isPublic') {
      const toStatus = item.newValue === 'true' ? '공개' : '비공개';
      return `'${field}'가 '${toStatus}'로 변경되었습니다.`;
    }
    if (!item.oldValue && item.newValue) {
      return `'${field}' 정보가 등록되었습니다.`;
    } else if (item.oldValue && !item.newValue) {
      return `'${field}' 정보가 삭제되었습니다.`;
    } else {
       return `'${field}' 정보가 변경되었습니다.`;
    }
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
        {/* Flip Container */}
        <View>
            {/* Front Side */}
            <Animated.View style={[styles.mainCard, { backfaceVisibility: 'hidden' }, frontAnimatedStyle]} pointerEvents={isFlipped ? 'none' : 'auto'}>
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
                    <View style={[styles.infoRow, { alignItems: 'center' }]}>
                        <Feather name="phone" size={18} color="#FFFFFF" />
                        {/* 전화번호 텍스트 (클릭 시 통화 연결) */}
                        <PhoneCallButton 
                            phoneNumber={safeCard.phone} 
                            containerStyle={{ flex: 1 }}
                            textStyle={styles.infoText}
                        />
                    </View>
                    ) : null}
                    {safeCard.cardAddress ? (
                    <View style={styles.infoRow}>
                        <Feather name="map-pin" size={18} color="#FFFFFF" />
                        <Text style={styles.infoText}>{safeCard.cardAddress}</Text>
                    </View>
                    ) : null}
                </View>
            </Animated.View>

            {/* Back Side (History) */}
            <Animated.View style={[
                styles.mainCard, 
                { 
                    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                    backfaceVisibility: 'hidden', 
                    paddingVertical: 16,
                    paddingHorizontal: 20,
                    alignItems: 'stretch' // 기존 center에서 변경
                }, 
                backAnimatedStyle
            ]} pointerEvents={isFlipped ? 'auto' : 'none'}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                    <Text style={{ color: '#fff', fontSize: 18, fontWeight: '700' }}>변경 이력</Text>
                    <TouchableOpacity onPress={() => flipTo(currentVal.current + 180)}>
                        <Feather name="rotate-ccw" size={20} color="#fff" />
                    </TouchableOpacity>
                </View>

                 {safeCard.isPublic === false ? (
                    // 🔒 비공개 화면
                    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 20 }}>
                        <Feather name="lock" size={40} color="rgba(255,255,255,0.3)" style={{ marginBottom: 12 }} />
                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '600' }}>
                            비공개 정보입니다.
                        </Text>
                        <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginTop: 4 }}>
                            상대방이 이력을 공개하지 않았습니다.
                        </Text>
                    </View>
                 ) : (
                    // 📜 공개 화면 (기존 리스트)
                    <ScrollView style={{ flex: 1 }} nestedScrollEnabled={true}>
                        {timelineHistory.length > 0 ? (
                            timelineHistory.map((item, index) => (
                                <View key={item.historyId} style={{ flexDirection: 'row', marginBottom: 16 }}>
                                    <View style={{ alignItems: 'center', marginRight: 12 }}>
                                        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: index === 0 ? '#fff' : 'rgba(255,255,255,0.3)' }} />
                                        {index < timelineHistory.length - 1 && <View style={{ width: 1, flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 }} />}
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700', marginBottom: 2 }}>{formatDate(item.createdAt)}</Text>
                                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, lineHeight: 18 }}>{getDescription(item)}</Text>
                                    </View>
                                </View>
                            ))
                        ) : (
                            <Text style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: 20 }}>변경 이력이 없습니다.</Text>
                        )}
                    </ScrollView>
                 )}
            </Animated.View>
        </View>

        {/* Action Button to Flip */}
        <TouchableOpacity 
            style={[styles.section, { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 12 }]} 
            onPress={() => flipTo(currentVal.current + 180)}
        >
            <Feather name="clock" size={18} color="#A78BFA" style={{ marginRight: 8 }} />
            <Text style={{ color: '#A78BFA', fontWeight: '600' }}>변경 이력 보기</Text>
        </TouchableOpacity>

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

