import React, { useState, useRef, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Dimensions, Modal, Alert, TouchableWithoutFeedback, StyleSheet, Animated, PanResponder, LayoutAnimation, Platform, UIManager } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { MyCardSummary } from '@/types/mycard';
import { fetchExchangeHistory } from '@/api/wallet';
import { ExchangeHistoryItem } from '@/types/history';
import { getAccessToken } from '@/auth/tokenStorage'; // tokenStorage에서 직접 가져오기
import { myCardDetailStyles as styles } from '@/styles/shared/myCardDetail.styles';
import { getCardDesign } from '@/utils/cardDesign';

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

  // 임시 타임라인 데이터
  const timelineHistory = [
      { date: '2024.02.04', desc: "'직책' 정보가 'Team Lead'에서 'Director'로 변경되었습니다." },
      { date: '2023.12.20', desc: "'소속' 정보가 업데이트되었습니다." }
  ];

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
                // Alert.alert('Error', '로그인 정보가 없습니다.'); // 조용히 실패 처리
                return;
            }

            // Alert.alert('Debug', `Fetching history for ID: ${targetCardId}`);
            const data = await fetchExchangeHistory(token, targetCardId);
            console.log(`[MyCardDetail] History fetched for card ${targetCardId}:`, data);
            
            // 최신순 정렬 (내림차순)
            const sortedData = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            // Alert.alert('Debug', `History Count: ${data.length}`);
            setHistory(sortedData);
        } catch (err: any) {
            console.error('History fetch failed', err);
            Alert.alert('Error', '교환 내역을 불러오는데 실패했습니다: ' + err.message);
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
    name: card.nickname || card.name || '이름 없음',
    company: card.organization || card.company || '소속 없음',
    position: card.position || '직책 없음',
    address: card.address || '',
    email: card.cardEmail || card.email || '',
    phone: card.personPhone || card.phone || '',
    category: card.cardType || 'game', // 기본값
  };

  const handleDeletePress = () => {
    setOptionsVisible(false);
    Alert.alert(
      "명함 삭제",
      "정말로 이 명함을 삭제하시겠습니까?\n삭제된 명함은 복구할 수 없습니다.",
      [
        { text: "취소", style: "cancel" },
        { 
          text: "삭제", 
          style: "destructive", 
          onPress: onDelete 
        }
      ]
    );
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
              frontAnimatedStyle
            ]}
          >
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
                    
                    {/* 주소 표시 (이메일 위, 전화번호 아래) */}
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
          </Animated.View>

          {/* 명함 뒷면 (교환 내역 / 변경 이력) */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.flipCardBack,
              backAnimatedStyle
            ]}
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
                        timelineHistory.map((item, index) => (
                            <View key={index} style={{
                                flexDirection: 'row',
                                marginBottom: 20,
                            }}>
                                <View style={{ alignItems: 'center', marginRight: 16 }}>
                                    <View style={{ 
                                        width: 12, height: 12, borderRadius: 6, 
                                        backgroundColor: index === 0 ? '#fff' : 'rgba(255,255,255,0.3)',
                                        borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)'
                                    }} />
                                    {index < timelineHistory.length - 1 && (
                                        <View style={{ 
                                            width: 2, flex: 1, backgroundColor: 'rgba(255,255,255,0.2)',
                                            marginVertical: 4
                                        }} />
                                    )}
                                </View>
                                <View style={{ flex: 1, paddingBottom: 10 }}>
                                    <Text style={{ color: '#fff', fontSize: 14, fontWeight: '700', marginBottom: 4 }}>
                                        {item.date}
                                    </Text>
                                    <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 20 }}>
                                        {item.desc}
                                    </Text>
                                </View>
                            </View>
                        ))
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
    </View>
  );
}

const localStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'transparent', // 배경 딤 처리 제거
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
});

