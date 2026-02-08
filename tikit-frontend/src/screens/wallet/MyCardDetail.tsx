import React, { useState, useRef, useEffect } from 'react';
import { Alert, View, Text, ScrollView, TouchableOpacity, Dimensions, Modal, TouchableWithoutFeedback, StyleSheet, Animated, PanResponder, LayoutAnimation, Platform, UIManager, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { MyCardSummary } from '@/types/mycard';
import { fetchCardHistory } from '@/api/card';
import { fetchExchangeHistory } from '@/api/wallet';
import { ExchangeHistoryItem, CardHistoryResponse } from '@/types/history';
import { getAccessToken } from '@/auth/tokenStorage'; // tokenStorage에서 직접 가져오기
import { myCardDetailStyles as styles } from '@/styles/shared/myCardDetail.styles';
import { getCardDesign } from '@/utils/cardDesign';
import Toast from 'react-native-toast-message';

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

interface MyCardDetailProps {
  card: Partial<MyCardSummary> & Partial<BusinessCard>; // 호환성 유지
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onViewSharedWith: () => void;
  onViewTimeline: () => void;
  onSetMainCard?: () => void;
}

export function MyCardDetail({
  card,
  onBack,
  onEdit,
  onDelete,
  onViewSharedWith,
  onViewTimeline,
}: MyCardDetailProps) {
  const { width: screenWidth } = Dimensions.get('window');
  const [isOptionsVisible, setOptionsVisible] = useState(false);
  const [isTimelineExpanded, setTimelineExpanded] = useState(false);
  
  // 교환 내역 상태
  const [history, setHistory] = useState<ExchangeHistoryItem[]>([]);
  // 뒷면 콘텐츠 타입 ('exchange' | 'timeline')
  const [backContentType, setBackContentType] = useState<'exchange' | 'timeline'>('exchange');
  // 카드가 뒤집혔는지 여부
  const [isFlipped, setIsFlipped] = useState(false);

  // 타임라인 데이터
  const [timelineHistory, setTimelineHistory] = useState<CardHistoryResponse[]>([]);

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

  // 🛠️ [추가] 날짜 포맷팅 (YYYY.MM.DD)
  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`;
  };

  // 🛠️ [추가] 변경 내용 설명 생성기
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
       // 내용이 너무 길면 줄임표 처리 등은 여기서 로직 추가 가능
       //return `'${field}' 정보가 변경되었습니다.`;
       // 상세하게 보여주고 싶다면 아래 코드 사용:
       return `'${field}' 정보가 '${item.oldValue}'에서 '${item.newValue}'(으)로 변경되었습니다.`;
    }
  };

  useEffect(() => {
    const loadHistory = async () => {
        // cardId가 없으면 id 필드도 확인 (DTO 불일치 대응)
        const targetCardId = card.cardId ?? (card as any).id;
        console.log('[MyCardDetail] Checking card ID:', targetCardId, 'Full card obj:', card);

        if (!targetCardId) {
            console.log('No Card ID found');
            return;
        }

        try {
            const token = await getAccessToken();
            if (!token) {
                console.log('No Token found in storage');
                Toast.show({
                    type: 'error',
                    text1: '로그인 정보가 없습니다.',
                });
                return;
            }

            const [exchangeData, historyData] = await Promise.all([
                fetchExchangeHistory(token, targetCardId).catch(() => []), // 실패해도 죽지 않게 예외처리
                fetchCardHistory(token, targetCardId).catch(() => [])      // 실패해도 죽지 않게 예외처리
            ]);
            console.log(`[MyCardDetail] History fetched for card ${targetCardId}:`, exchangeData);
            
            // 최신순 정렬 (내림차순)
            const sortedData = exchangeData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
          setHistory(sortedData);
          
          setTimelineHistory(historyData);
        } catch (err: any) {
            console.error('History fetch failed', err);
            Toast.show({
                type: 'error',
                text1: '교환 내역을 불러오는데 실패했습니다: ' + err.message,
            });
        }
    };

    loadHistory();
  }, [card, (card as any).id]); // card 전체가 변경될 때 다시 실행

  // 애니메이션 값
  const flipAnim = useRef(new Animated.Value(0)).current;
  const currentVal = useRef(0);
  
  // 가이드 텍스트 깜빡임 애니메이션
  const fadeAnim = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 0.3,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [fadeAnim]);

  const flipTo = (nextVal: number) => {
    Animated.spring(flipAnim, {
      toValue: nextVal,
      friction: 8,
      tension: 10,
      useNativeDriver: true,
    }).start();
    currentVal.current = nextVal;
    
    // 180도의 홀수 배수일 때 뒤집힌 상태 (180, 540, 900...)
    const isBackVisible = (nextVal / 180) % 2 === 1;
    setIsFlipped(isBackVisible);
  };

  const handleSectionPress = (type: 'exchange' | 'timeline') => {
    if (!isFlipped) {
        // [Front -> Back] : 뒤집어서 해당 섹션 보여주기
        setBackContentType(type);
        flipTo(currentVal.current + 180);
    } else {
        if (backContentType === type) {
            // [Back -> Front] : 같은 섹션 누르면 닫기 (원위치)
            flipTo(currentVal.current + 180);
        } else {
            // [Back A -> Back B] : 다른 섹션 누르면 한 바퀴 돌려서 내용 바꾸기
            // 내용 변경은 애니메이션 시작과 동시에 해도, 뒷면이 숨겨지는 동안(0~90도 구간)에는 안보이므로 괜찮음
            // 하지만 Front가 잠깐 보일 수 있음. 이는 자연스러운 전환 효과로 간주.
            setBackContentType(type);
            flipTo(currentVal.current + 360);
        }
    }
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

  const panResponder = useRef(
    PanResponder.create({
      // 내부 ScrollView의 터치를 뺏지 않도록 false로 설정
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10 && Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
      },
      onPanResponderRelease: (_, gestureState) => {
        const VELOCITY_THRESHOLD = 0.3;
        const DISTANCE_THRESHOLD = 50;
        
        // 왼쪽으로 스와이프 (다음 면으로)
        if (gestureState.dx < -DISTANCE_THRESHOLD || gestureState.vx < -VELOCITY_THRESHOLD) {
           flipTo(currentVal.current - 180);
        } 
        // 오른쪽으로 스와이프 (이전 면으로)
        else if (gestureState.dx > DISTANCE_THRESHOLD || gestureState.vx > VELOCITY_THRESHOLD) {
           flipTo(currentVal.current + 180);
        }
      },
    })
  ).current;

  // 디자인 시스템 적용
  const design = getCardDesign(card.designTemplate ?? card.cardType);
  const gradientColors = design.gradient || [design.bg, design.bg];
  
  // 버튼/포인트 색상은 그라데이션의 첫번째 색상 사용
  const pointColor = gradientColors[0];

  // 표시 데이터 정리
  const displayData = {
    name: card.nickname || (card as any).name || '이름 없음',
    company: card.organization || (card as any).company || '소속 없음',
    position: card.position || '직책 없음',
    address: card.address || '',
    email: card.cardEmail || (card as any).email || '',
    phone: card.personPhone || (card as any).phone || '',
    category: card.cardType || 'game', // 기본값
  };

  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false); // 삭제 모달 상태 추가

  const handleDeletePress = () => {
    setOptionsVisible(false);
    setDeleteModalVisible(true);
  };

  const toggleTimeline = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTimelineExpanded(!isTimelineExpanded);
  };

  // 상대 시간 포맷터
  const formatRelativeTime = (dateString: string) => {
    const now = new Date();
    const past = new Date(dateString);
    const diffTime = now.getTime() - past.getTime();
    
    // 24시간 미만이면 "오늘"
    if (diffTime >= 0 && diffTime < 24 * 60 * 60 * 1000) {
        return "오늘";
    }

    const diffDays = Math.ceil(Math.abs(diffTime) / (1000 * 60 * 60 * 24));

    if (diffDays < 7) {
      return `${diffDays}일 전`;
    } else if (diffDays < 30) {
      return `${Math.floor(diffDays / 7)}주 전`;
    } else {
      return `${Math.floor(diffDays / 30)}달 전`;
    }
  };

  return (
    <View style={styles.container}>
      {/* Options Modal */}
      <Modal
        visible={isOptionsVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setOptionsVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setOptionsVisible(false)}>
          <View style={localStyles.modalOverlay}>
            <View style={localStyles.menuContainer}>
              <TouchableOpacity 
                style={localStyles.menuItem} 
                onPress={() => {
                  setOptionsVisible(false);
                  onEdit();
                }}
              >
                <Feather name="edit-3" size={18} color="#FFFFFF" style={localStyles.menuIcon} />
                <Text style={localStyles.menuText}>명함 수정</Text>
              </TouchableOpacity>
              
              <View style={localStyles.menuSeparator} />

              <TouchableOpacity 
                style={localStyles.menuItem} 
                onPress={handleDeletePress}
              >
                <Feather name="trash-2" size={18} color="#FF453A" style={localStyles.menuIcon} />
                <Text style={[localStyles.menuText, { color: '#FF453A' }]}>명함 삭제</Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>내 명함</Text>
        <TouchableOpacity onPress={() => setOptionsVisible(true)} style={styles.headerButton}>
          <Feather name="edit-2" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={true} // 부모 스크롤뷰에도 중첩 스크롤 허용 설정
        scrollEnabled={false}
      >
        {/* 명함 컨테이너 */}
        <View style={styles.flipCardContainer}>
          {/* 명함 앞면 */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.flipCardFront,
              frontAnimatedStyle,
            ]}

            pointerEvents={isFlipped ? 'none' : 'auto'}
          >
            {card.profileImageUrl ? (
                <ImageBackground
                    source={{ uri: card.profileImageUrl }}
                    style={[styles.card, { overflow: 'hidden', padding: 0 }]}
                    resizeMode="cover"
                >
                    {/* Full size overlay */}
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <View style={{ flex: 1, padding: 22, justifyContent: 'center' }}>
                            {/* 우측 상단: Tikit 로고 */}
                            <View style={{ position: 'absolute', top: 24, right: 24, alignItems: 'flex-end', opacity: 0.9 }}>
                                <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: 1.5, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }}>TIKIT</Text>
                                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 10, fontWeight: '500', letterSpacing: 0.5, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>Smart Card</Text>
                            </View>

                            {/* 명함 정보 */}
                            <View style={styles.cardInfo}>
                                <Text style={[styles.cardName, { textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 }]}>{displayData.name}</Text>
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                                    <Text style={[styles.cardPosition, { marginBottom: 0, marginRight: 8, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }]}>{displayData.position}</Text>
                                    <View style={{ width: 1, height: 12, backgroundColor: 'rgba(255,255,255,0.8)', marginRight: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.5, shadowRadius: 2 }} />
                                    <Text style={[styles.cardCompany, { marginBottom: 0, textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }]}>{displayData.company}</Text>
                                </View>

                                {/* 상세 정보 (카드 내부로 이동) */}
                                <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.5)' }}>
                                    {displayData.phone ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                            <Feather name="smartphone" size={14} color="rgba(255,255,255,0.95)" style={{ marginRight: 8, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }} />
                                            <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 13, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>{displayData.phone}</Text>
                                        </View>
                                    ) : null}
                                    
                                    {displayData.address ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                            <Feather name="globe" size={14} color="rgba(255,255,255,0.95)" style={{ marginRight: 8, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }} />
                                            <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 13, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>{displayData.address}</Text>
                                        </View>
                                    ) : null}

                                    {displayData.email ? (
                                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                            <Feather name="mail" size={14} color="rgba(255,255,255,0.95)" style={{ marginRight: 12, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 2 }} />
                                            <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 13, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.75)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3 }}>{displayData.email}</Text>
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
                {/* 우측 상단: Tikit 로고 */}
                <View style={{ position: 'absolute', top: 24, right: 24, alignItems: 'flex-end', opacity: 0.9 }}>
                    <Text style={{ color: '#fff', fontSize: 20, fontWeight: '900', letterSpacing: 1.5 }}>TIKIT</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 10, fontWeight: '500', letterSpacing: 0.5 }}>Smart Card</Text>
                </View>

                {/* 명함 정보 */}
                <View style={styles.cardInfo}>
                    <Text style={styles.cardName}>{displayData.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
                        <Text style={[styles.cardPosition, { marginBottom: 0, marginRight: 8 }]}>{displayData.position}</Text>
                        <View style={{ width: 1, height: 12, backgroundColor: 'rgba(255,255,255,0.4)', marginRight: 8 }} />
                        <Text style={[styles.cardCompany, { marginBottom: 0 }]}>{displayData.company}</Text>
                    </View>

                    {/* 상세 정보 (카드 내부로 이동) */}
                    <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.2)' }}>
                        {displayData.phone ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                <Feather name="smartphone" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{displayData.phone}</Text>
                            </View>
                        ) : null}
                        
                        {displayData.address ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                                <Feather name="globe" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{displayData.address}</Text>
                            </View>
                        ) : null}

                        {displayData.email ? (
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <Feather name="mail" size={14} color="rgba(255,255,255,0.8)" style={{ marginRight: 8 }} />
                                <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500' }}>{displayData.email}</Text>
                            </View>
                        ) : null}
                    </View>
                </View>
                </LinearGradient>
            )}
          </Animated.View>

          {/* 명함 뒷면 (교환 내역 / 변경 이력) */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.flipCardBack,
              backAnimatedStyle,
            ]}

            pointerEvents={isFlipped ? 'auto' : 'none'}
          >
             <LinearGradient
              colors={gradientColors}
              style={[styles.card, { padding: 0 }]} // 카드 전체에 그라데이션 적용
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.1)' }}>
                  {/* 헤더 */}
                  <View style={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '800' }}>
                        {backContentType === 'exchange' ? '교환 내역' : '변경 이력'}
                      </Text>
                      <TouchableOpacity onPress={() => flipTo(currentVal.current + 180)}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', opacity: 0.7 }}>
                          <Feather name="rotate-ccw" size={20} color="#fff" />
                        </View>
                      </TouchableOpacity>
                    </View>
                    <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 4 }}>
                      {backContentType === 'exchange' 
                        ? `${history.length}명과 교환` 
                        : `${timelineHistory.length}개의 수정 기록`}
                    </Text>
                  </View>

                  {/* 리스트 */}
                  <ScrollView 
                    style={{ flex: 1, paddingHorizontal: 24 }}
                    contentContainerStyle={{ paddingBottom: 24 }}
                    nestedScrollEnabled={true} // 안드로이드 중첩 스크롤 허용
                    showsVerticalScrollIndicator={true} // 스크롤바 보이게
                  >
                    {backContentType === 'exchange' ? (
                        // 교환 내역 리스트
                        history.map((item) => (
                          <View key={item.relationId} style={{
                            backgroundColor: 'rgba(255,255,255,0.1)',
                            borderRadius: 16,
                            padding: 16,
                            marginBottom: 12,
                            borderWidth: 1,
                            borderColor: 'rgba(255,255,255,0.1)',
                            flexDirection: 'row',
                            alignItems: 'center'
                          }}>
                            {/* 정보 */}
                            <View style={{ flex: 1 }}>
                              <Text style={{ color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 2 }}>{item.name}</Text>
                              <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 13, fontWeight: '500', marginBottom: 2 }}>{item.position}</Text>
                              <Text style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{item.company}</Text>
                              <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, marginTop: 6 }}>
                                {formatRelativeTime(item.date)} · {item.location}
                              </Text>
                            </View>
                          </View>
                        ))
                    ) : (
                        // 변경 이력 리스트 (타임라인 스타일)
                        timelineHistory.length > 0 ? (
                            timelineHistory.map((item, index) => (
                                <View key={item.historyId} style={{ // index 대신 historyId 사용 추천
                                    flexDirection: 'row',
                                    marginBottom: 20,
                                }}>
                                    <View style={{ alignItems: 'center', marginRight: 16 }}>
                                        {/* 타임라인 점 */}
                                        <View style={{ 
                                            width: 12, height: 12, borderRadius: 6, 
                                            backgroundColor: index === 0 ? '#fff' : 'rgba(255,255,255,0.3)',
                                            borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)'
                                        }} />
                                        {/* 타임라인 선 */}
                                        {index < timelineHistory.length - 1 && (
                                            <View style={{ 
                                                width: 2, flex: 1, backgroundColor: 'rgba(255,255,255,0.2)',
                                                marginVertical: 4
                                            }} />
                                        )}
                                    </View>
                                    <View style={{ flex: 1, paddingBottom: 10 }}>
                                        {/* 날짜 */}
                                        <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 }}>
                                            {formatDate(item.createdAt)}
                                        </Text>
                                        {/* 설명 (헬퍼 함수 사용) */}
                                        <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 20 }}>
                                            {getDescription(item)}
                                        </Text>
                                        
                                        {/* (옵션) 상세 변경값 보여주기 - 필요하면 주석 해제 */}
                                        {/* <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 4 }}>
                                            {item.oldValue} → {item.newValue}
                                        </Text> 
                                        */}
                                    </View>
                                </View>
                            ))
                        ) : (
                            // 데이터 없을 때 표시
                            <View style={{ padding: 20, alignItems: 'center' }}>
                                <Text style={{ color: 'rgba(255,255,255,0.5)' }}>변경 이력이 없습니다.</Text>
                            </View>
                        )
                    )}
                  </ScrollView>
                </View>
             </LinearGradient>
          </Animated.View>
        </View>

        {/* 통계 및 이력 섹션 */}
        <View style={styles.statsSection}>
          {/* 1. 명함 교환 통계 */}
          <TouchableOpacity 
            style={styles.statRow}
            onPress={() => handleSectionPress('exchange')}
          >
            <View style={styles.statLeft}>
              <View style={[styles.statIconCircle, { backgroundColor: pointColor }]}>
                <Feather name="users" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.statTexts}>
                <Text style={styles.statTitle}>명함 교환</Text>
                <Text style={styles.statSubtitle}>{history.length}명과 교환했어요</Text>
              </View>
            </View>
            <Text style={[styles.statValueBig, { color: pointColor }]}>{history.length}</Text>
          </TouchableOpacity>

          {/* 2. 변경 이력 */}
          <TouchableOpacity 
            style={styles.statRow}
            onPress={() => handleSectionPress('timeline')}
          >
            <View style={styles.statLeft}>
              <View style={[styles.statIconCircle, { backgroundColor: pointColor }]}>
                <Feather name="clock" size={20} color="#FFFFFF" />
              </View>
              <View style={styles.statTexts}>
                <Text style={styles.statTitle}>변경 이력</Text>
                <Text style={styles.statSubtitle}>{timelineHistory.length}개의 수정 기록</Text>
              </View>
            </View>
            <Text style={[styles.statValueBig, { color: pointColor }]}>{timelineHistory.length}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Delete Confirmation Modal */}
      <Modal
        visible={isDeleteModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={localStyles.modalOverlay}>
            <View style={localStyles.deleteModalContainer}>
                <Text style={localStyles.deleteModalTitle}>명함 삭제</Text>
                <Text style={localStyles.deleteModalMessage}>
                    정말로 이 명함을 삭제하시겠습니까?{"\n"}삭제된 명함은 복구할 수 없습니다.
                </Text>
                <View style={localStyles.deleteModalButtons}>
                    <TouchableOpacity 
                        style={[localStyles.deleteModalButton, localStyles.cancelButton]} 
                        onPress={() => setDeleteModalVisible(false)}
                    >
                        <Text style={localStyles.deleteModalButtonText}>취소</Text>
                    </TouchableOpacity>
                    <TouchableOpacity 
                        style={[localStyles.deleteModalButton, localStyles.deleteButton]} 
                        onPress={() => {
                            setDeleteModalVisible(false);
                            onDelete();
                        }}
                    >
                        <Text style={[localStyles.deleteModalButtonText, { color: '#ffffff' }]}>삭제</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
      </Modal>
    </View>
  );
}

const localStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  menuContainer: {
    position: 'absolute',
    top: 60, // 헤더 높이(약 50~60) 아래에 위치하도록 조정
    right: 20, // 우측 여백
    width: 200,
    backgroundColor: '#252525', // 다크 테마 배경
    borderRadius: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  menuIcon: {
    marginRight: 12,
  },
  menuText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  menuSeparator: {
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  deleteModalContainer: {
      width: '80%',
      backgroundColor: '#252525',
      borderRadius: 16,
      padding: 24,
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 5,
  },
  deleteModalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginBottom: 12,
  },
  deleteModalMessage: {
      fontSize: 14,
      color: '#9CA3AF',
      textAlign: 'center',
      marginBottom: 24,
      lineHeight: 20,
  },
  deleteModalButtons: {
      flexDirection: 'row',
      width: '100%',
      gap: 12,
  },
  deleteModalButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 8,
      alignItems: 'center',
      justifyContent: 'center',
  },
  cancelButton: {
      backgroundColor: '#374151',
  },
  deleteButton: {
      backgroundColor: '#EF4444',
  },
  deleteModalButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#FFFFFF',
  }
});

