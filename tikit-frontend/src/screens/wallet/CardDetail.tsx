import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Animated, ImageBackground } from 'react-native';
import { fetchWalletCardHistory } from '@/api/card';
import { fetchWalletCardOwnerId } from '@/services/wallet';
import { isSuccess } from '@/utils/http';
import { CardHistoryResponse } from '@/types/history';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { cardDetailStyles as styles } from '@/styles/screens/cards/cardDetail.styles';

import { PlaceSearchModal } from '@/components/modals/PlaceSearchModal';
import { IssuePassModal } from '@/components/modals/IssuePassModal';
import { RevokePassModal } from '@/components/modals/RevokePassModal';
import { UserInfo } from '@/hooks/legacy/useAuth';
import { LinearGradient } from 'expo-linear-gradient';
import { getCardDesign } from '@/utils/cardDesign';
import PhoneCallButton from '@/components/PhoneCallButton';
import Toast from 'react-native-toast-message';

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
    cardAddress: rawCard.address || '', 
    meetAddress: rawCard.meetPlaceAddr || rawCard.location?.address || '', 
    isPublic: rawCard.isPublic,
    designTemplate: rawCard.designTemplate || rawCard.design || 'work', // 디자인 템플릿 추가
    cardType: rawCard.cardType || 'work',
    profileImageUrl: rawCard.profileImageUrl, // 이미지 URL 추가
  };

  const [memo, setMemo] = useState(safeCard.notes || '');
  const [isEditingMemo, setIsEditingMemo] = useState(false);
  const [showPlaceModal, setShowPlaceModal] = useState(false);
  const [placeData, setPlaceData] = useState<{ name: string; address: string; lat: number; lng: number } | null>(null);

  // Admin Pass Modal State
  const [showPassModal, setShowPassModal] = useState(false);
  const [showRevokePassModal, setShowRevokePassModal] = useState(false);
  const [ownerUserId, setOwnerUserId] = useState<number | null>(null);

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

  React.useEffect(() => {
    const loadOwnerId = async () => {
      if (!showPassModal || !accessToken || !card.cardId) return;
      try {
        const result = await fetchWalletCardOwnerId(accessToken, card.cardId);
        if (isSuccess(result)) {
          setOwnerUserId(result.data.userId);
        } else {
          console.warn('[CardDetail] ownerUserId 조회 실패:', result.message);
        }
      } catch (e) {
        console.warn('[CardDetail] ownerUserId 조회 오류:', e);
      }
    };
    loadOwnerId();
  }, [showPassModal, accessToken, card.cardId]);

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

  // 디자인 적용
  const design = getCardDesign(safeCard.designTemplate || safeCard.cardType);
  const gradientColors = design.gradient || [design.bg, design.bg];

  return (
    <View style={styles.container}>
      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 24, paddingBottom: 100 }}
      >
        {/* Flip Container */}
        <View style={styles.flipCardContainer}>
            {/* Front Side */}
            <Animated.View style={[styles.flipCard, styles.flipCardFront, frontAnimatedStyle]} pointerEvents={isFlipped ? 'none' : 'auto'}>
            {safeCard.profileImageUrl ? (
                <ImageBackground
                    source={{ uri: safeCard.profileImageUrl }}
                    style={[styles.card, { overflow: 'hidden', padding: 0 }]}
                    resizeMode="cover"
                >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <View style={{ flex: 1, padding: 22, justifyContent: 'center' }}>
                            {/* 상단 로고 */}
                            <View style={{ position: 'absolute', top: 24, right: 24, alignItems: 'flex-end', opacity: 0.9 }}>
                                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: 1.5 }}>TIKIT</Text>
                                <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '500', letterSpacing: 0.5 }}>Smart Card</Text>
                            </View>

                            {/* 명함 정보 */}
                            <View style={styles.cardInfo}>
                                <Text style={styles.cardName}>{safeCard.name}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                    <Text style={[styles.cardPosition, { marginBottom: 0, marginRight: 8 }]}>{safeCard.position}</Text>
                                    <View style={{ width: 1, height: 12, backgroundColor: 'rgba(255,255,255,0.4)', marginRight: 8 }} />
                                    <Text style={[styles.cardCompany, { marginBottom: 0 }]}>{safeCard.company}</Text>
                                </View>

                                {/* 상세 정보 (카드 내부) */}
                                <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' }}>
                                    {safeCard.phone ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                            <Feather name="smartphone" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                            {/* PhoneCallButton style needs adaptation or replace with Text + Touchable */}
                                            <PhoneCallButton 
                                                phoneNumber={safeCard.phone} 
                                                containerStyle={{}}
                                                textStyle={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}
                                            />
                                        </View>
                                    ) : null}
                                    
                                    {safeCard.cardAddress ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                            <Feather name="map-pin" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{safeCard.cardAddress}</Text>
                                        </View>
                                    ) : null}

                                    {safeCard.email ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="mail" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{safeCard.email}</Text>
                                        </View>
                                    ) : null}
                                </View>
                            </View>
                        </View>
                    </View>
                </ImageBackground>
            ) : (
                <LinearGradient
                  colors={gradientColors}
                  style={styles.card}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                    {/* 상단 로고 */}
                    <View style={{ position: 'absolute', top: 24, right: 24, alignItems: 'flex-end', opacity: 0.9 }}>
                        <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: 1.5 }}>TIKIT</Text>
                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '500', letterSpacing: 0.5 }}>Smart Card</Text>
                    </View>

                    {/* 명함 정보 */}
                    <View style={styles.cardInfo}>
                        <Text style={styles.cardName}>{safeCard.name}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                            <Text style={[styles.cardPosition, { marginBottom: 0, marginRight: 8 }]}>{safeCard.position}</Text>
                            <View style={{ width: 1, height: 12, backgroundColor: 'rgba(255,255,255,0.4)', marginRight: 8 }} />
                            <Text style={[styles.cardCompany, { marginBottom: 0 }]}>{safeCard.company}</Text>
                        </View>

                        {/* 상세 정보 (카드 내부) */}
                        <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' }}>
                            {safeCard.phone ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                    <Feather name="smartphone" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                    {/* PhoneCallButton style needs adaptation or replace with Text + Touchable */}
                                    <PhoneCallButton 
                                        phoneNumber={safeCard.phone} 
                                        containerStyle={{}}
                                        textStyle={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}
                                    />
                                </View>
                            ) : null}
                            
                            {safeCard.cardAddress ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                    <Feather name="map-pin" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                    <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{safeCard.cardAddress}</Text>
                                </View>
                            ) : null}

                            {safeCard.email ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <Feather name="mail" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                    <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{safeCard.email}</Text>
                                </View>
                            ) : null}
                        </View>
                    </View>
                </LinearGradient>
            )}
            </Animated.View>

            {/* Back Side (History) */}
            <Animated.View style={[
                styles.flipCard, 
                styles.flipCardBack,
                backAnimatedStyle
            ]} pointerEvents={isFlipped ? 'auto' : 'none'}>
                 <LinearGradient
                  colors={gradientColors}
                  style={[styles.card, { padding: 0 }]} 
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.1)' }}>
                        <View style={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>변경 이력</Text>
                            <TouchableOpacity onPress={() => flipTo(currentVal.current + 180)}>
                                <Feather name="rotate-ccw" size={20} color="#fff" />
                            </TouchableOpacity>
                        </View>

                        {safeCard.isPublic === false ? (
                             <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', paddingBottom: 20 }}>
                                 <Feather name="lock" size={40} color="rgba(255,255,255,0.3)" style={{ marginBottom: 12 }} />
                                 <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 16, fontWeight: '600' }}>비공개 정보입니다.</Text>
                             </View>
                        ) : (
                             <ScrollView style={{ flex: 1, paddingHorizontal: 24 }} nestedScrollEnabled={true}>
                                 {timelineHistory.length > 0 ? (
                                     timelineHistory.map((item, index) => (
                                         <View key={item.historyId} style={{ flexDirection: 'row', marginBottom: 20 }}>
                                             <View style={{ alignItems: 'center', marginRight: 16 }}>
                                                 <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: index === 0 ? '#fff' : 'rgba(255,255,255,0.3)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' }} />
                                                 {index < timelineHistory.length - 1 && <View style={{ width: 2, flex: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginVertical: 4 }} />}
                                             </View>
                                             <View style={{ flex: 1, paddingBottom: 10 }}>
                                                 <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 }}>{formatDate(item.createdAt)}</Text>
                                                 <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 20 }}>{getDescription(item)}</Text>
                                             </View>
                                         </View>
                                     ))
                                 ) : (
                                     <Text style={{ color: 'rgba(255,255,255,0.5)', textAlign: 'center', marginTop: 20 }}>변경 이력이 없습니다.</Text>
                                 )}
                             </ScrollView>
                        )}
                    </View>
                 </LinearGradient>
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
            {!isEditingMemo && (
                <TouchableOpacity onPress={() => setIsEditingMemo(true)} style={{ padding: 4 }}>
                    <Feather name="edit-2" size={16} color="#A78BFA" />
                </TouchableOpacity>
            )}
          </View>
          
          {isEditingMemo ? (
              <View>
                  <TextInput
                    style={styles.memoInput}
                    placeholder="메모를 추가하세요"
                    placeholderTextColor="#6B7280"
                    value={memo}
                    onChangeText={setMemo}
                    multiline
                  />
                  <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 12, gap: 12 }}>
                      <TouchableOpacity 
                        onPress={() => {
                            setMemo(safeCard.notes || ''); // 취소 시 원래 값 복구
                            setIsEditingMemo(false);
                        }}
                        style={{ paddingVertical: 8, paddingHorizontal: 12 }}
                      >
                          <Text style={{ color: '#9CA3AF', fontSize: 14 }}>취소</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        onPress={() => {
                            if (onUpdate) {
                                onUpdate({
                                    ...card, // spread original card
                                    notes: memo,
                                    // Handle location updates if any placeData exists
                                    meetLat: placeData?.lat ?? (card as any).meetLat,
                                    meetLng: placeData?.lng ?? (card as any).meetLng,
                                    meetPlaceAddr: placeData?.address ?? (card as any).meetPlaceAddr,
                                    location: placeData ? { address: placeData.address, lat: placeData.lat, lng: placeData.lng } : (card as any).location
                                });
                                setIsEditingMemo(false);
                            }
                        }}
                        style={{ backgroundColor: '#7C3AED', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 8 }}
                      >
                          <Text style={{ color: '#FFF', fontWeight: '600', fontSize: 14 }}>저장</Text>
                      </TouchableOpacity>
                  </View>
              </View>
          ) : (
              <TouchableOpacity onPress={() => setIsEditingMemo(true)} style={{ minHeight: 40, justifyContent: 'center' }}>
                  <Text style={{ color: memo ? '#FFFFFF' : '#6B7280', fontSize: 14, lineHeight: 20 }}>
                      {memo || '메모가 없습니다. 탭하여 작성하세요.'}
                  </Text>
              </TouchableOpacity>
          )}
        </View>

        <View style={styles.buttonContainer}>
          {accessToken && (
            <>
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
              <TouchableOpacity
                style={[
                  styles.editButton,
                  { backgroundColor: '#EF4444', flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }
                ]}
                onPress={() => setShowRevokePassModal(true)}
              >
                <Feather name="slash" size={18} color="#FFFFFF" style={{ marginRight: 8 }} />
                <Text style={styles.editButtonText}>출입증 회수</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>

      <PlaceSearchModal
        visible={showPlaceModal}
        onClose={() => setShowPlaceModal(false)}
        onSelect={(place: { name: string; address: string; lat: number; lng: number }) => {
          setPlaceData(place);
          Toast.show({
            type: 'success',
            text1: '장소 선택',
            text2: `${place.name}으로 장소가 변경되었습니다.`,
          });
        }}
      />

      {/* Admin Pass Modal */}
      {showPassModal && accessToken && (
        <IssuePassModal
          visible={showPassModal}
          onClose={() => setShowPassModal(false)}
          targetUserName={safeCard.name}
          targetUserId={ownerUserId ?? undefined} 
          targetCardId={card.cardId}
          accessToken={accessToken}
        />
      )}

      {showRevokePassModal && accessToken && (
        <RevokePassModal
          visible={showRevokePassModal}
          onClose={() => setShowRevokePassModal(false)}
          targetUserName={safeCard.name}
          accessToken={accessToken}
          targetCardId={card.cardId}
        />
      )}
    </View>
  );
}

