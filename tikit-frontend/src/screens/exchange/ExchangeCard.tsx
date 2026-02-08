import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  PanResponder,
  Animated,
  Easing,
  Image,
  TouchableOpacity,
  ImageBackground,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { MyCardSummary } from '@/types/mycard';
import { getCardDesign } from '@/utils/cardDesign';
import { exchangeCardStyles as styles, CARD_WIDTH, CARD_HEIGHT } from '@/styles/shared/exchangeCard.styles';

interface ExchangeCardProps {
  cards: Partial<MyCardSummary>[];
  onCreateCard?: () => void;
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function ExchangeCard({
  cards,
  onCreateCard,
  onSwipeUp,
  isReady,
  onCardClick,
  onCardChange,
  initialIndex = 0, // 초기 인덱스 prop 추가
}: ExchangeCardProps & { initialIndex?: number }) { // 타입 확장
  const [currentIndex, setCurrentIndex] = React.useState(initialIndex);
  const currentIndexRef = useRef(initialIndex);
  const position = useRef(new Animated.ValueXY()).current;

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 텍스트 pulse 애니메이션
  const pulseScale = useRef(new Animated.Value(1)).current;

  // 슬롯 반짝임 애니메이션
  const slotOpacity = useRef(new Animated.Value(0.5)).current;

  // 타입 호환성을 위한 로컬 타입 정의
  type FlexibleCard = Partial<MyCardSummary> & {
    name?: string;
    company?: string;
    phone?: string;
    email?: string;
    profileImageUrl?: string;
  };

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(2000), // 잠시 대기
        Animated.timing(slotOpacity, {
          toValue: 1.0, // 밝아짐
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(slotOpacity, {
          toValue: 0.5, // 다시 희미해짐
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [currentIndex]);

  const currentCard = (cards[currentIndex] || {}) as FlexibleCard;
  const displayName = currentCard.nickname || currentCard.name || '명함을 만들어주세요';
  const displayCompany = currentCard.organization || currentCard.company || '회사명';
  const displayPosition = currentCard.position || '직책';
  // const displayTags = ['Developer', 'PM']; // 제거

  // 데이터 정리 (MyCardDetail과 동일하게)
  const displayData = {
    name: currentCard.nickname || currentCard.name || '이름 없음',
    company: currentCard.organization || currentCard.company || '소속 없음',
    position: currentCard.position || '직책 없음',
    email: currentCard.cardEmail || currentCard.email || '',
    phone: currentCard.personPhone || currentCard.phone || '',
  };

  const getGradientColors = (designType?: string | number): string[] => {
    const design = getCardDesign(designType);
    return design.gradient || [design.bg, design.bg];
  };

  const hexToRgba = (hex: string, alpha: number) => {
    const sanitized = hex.replace('#', '');
    const bigint = parseInt(sanitized, 16);
    const r = (bigint >> 16) & 255;
    const g = (bigint >> 8) & 255;
    const b = bigint & 255;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  };

  const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

  const gradientColors = getGradientColors(currentCard.designTemplate ?? currentCard.cardType);
  const primaryColor = gradientColors[0];

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    shineX.setValue(-CARD_WIDTH);
    const shineLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shineX, {
          toValue: CARD_WIDTH * 2,
          duration: 2500,
          easing: Easing.linear,
          useNativeDriver: true,
        }),
        Animated.delay(2000),
      ])
    );
    shineLoop.start();
    return () => shineLoop.stop();
  }, [currentIndex]);

  // 텍스트 커졌다 작아졌다 애니메이션
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.05,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseScale, {
          toValue: 0.95,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // 위로 밀기 제스처 + 좌우 스와이프
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dy) > 5 || Math.abs(gesture.dx) > 5;
      },
      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        return Math.abs(gesture.dy) > 5 || Math.abs(gesture.dx) > 5;
      },
      onPanResponderGrant: () => {
      },
      onPanResponderMove: (_, gesture) => {
        const isHorizontal = Math.abs(gesture.dx) > Math.abs(gesture.dy);

        if (isHorizontal) {
          const clampedX = clamp(gesture.dx, -80, 80);
          position.setValue({ x: clampedX, y: 0 });
        } else if (gesture.dy < 0) {
          position.setValue({ x: 0, y: gesture.dy });
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (Math.abs(gesture.dy) < 10 && Math.abs(gesture.dx) < 10) {
          if (onCardClick) {
            onCardClick(currentIndexRef.current);
          }
          return;
        }

        const isHorizontalSwipe = Math.abs(gesture.dx) > Math.abs(gesture.dy);
        
        if (isHorizontalSwipe && Math.abs(gesture.dx) > 50) {
          const currentIdx = currentIndexRef.current; // ref에서 최신 값 가져오기
          const direction = gesture.dx > 0 ? 1 : -1;
          let targetIndex = direction > 0 ? currentIdx + 1 : currentIdx - 1;

          // 순환 로직: 1->2->3->1, 3<-2<-1<-3
          if (targetIndex >= cards.length) {
            targetIndex = 0; // 마지막 카드 다음 -> 첫 번째 카드
          } else if (targetIndex < 0) {
            targetIndex = cards.length - 1; // 첫 번째 카드 이전 -> 마지막 카드
          }

          animateCardTransition(targetIndex, direction);
          return;
        }

        if (gesture.dy < -100) {
          Animated.timing(position, {
            toValue: { x: 0, y: -800 },
            duration: 300,
            useNativeDriver: false,
          }).start(() => {
            onSwipeUp();
            setTimeout(() => position.setValue({ x: 0, y: 0 }), 500);
          });
          return;
        }
        
        Animated.spring(position, {
          toValue: { x: 0, y: 0 },
          useNativeDriver: false,
        }).start();
      },
    })
  ).current;

  const animateCardTransition = (nextIndex: number, direction: number) => {
    Animated.timing(position, {
      toValue: { x: direction * CARD_WIDTH, y: 0 },
      duration: 180,
      useNativeDriver: false,
    }).start(() => {
      currentIndexRef.current = nextIndex;
      setCurrentIndex(nextIndex);
      onCardChange?.(nextIndex);

      position.setValue({ x: -direction * CARD_WIDTH * 0.35, y: 0 });

      Animated.spring(position, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: false,
        bounciness: 10,
      }).start();
    });
  };

  // 명함이 없을 때 빈 카드 표시
  if (!cards || cards.length === 0) {
    return (
      <View style={[styles.container, { flex: 1, justifyContent: 'center', marginTop: 0, paddingBottom: 60 }]}>
        <View style={[styles.cardWrapper, { justifyContent: 'center', alignItems: 'center' }]}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <TouchableOpacity
                onPress={onCreateCard}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 30,
                  backgroundColor: 'rgba(255,255,255,0.2)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.3)'
                }}
              >
                <Feather name="plus" size={48} color="#fff" />
              </TouchableOpacity>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', letterSpacing: -0.5 }}>
                명함을 만들어주세요
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: 15, marginTop: 8, fontWeight: '500' }}>
                아이콘을 눌러 명함 생성
              </Text>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { marginTop: 60 }]}>
      {/* Wallet Slot (Translucent Pocket) */}
      <Animated.View style={{
        position: 'absolute',
        top: -40,
        left: 0,
        right: 0,
        alignItems: 'center',
        zIndex: 20,
        pointerEvents: 'none', // 터치 이벤트 통과
        opacity: slotOpacity, // 반짝임 적용
      }}>
        <LinearGradient
          colors={['rgba(255,255,255,0.45)', 'rgba(255,255,255,0.05)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={{
            width: CARD_WIDTH + 14,
            height: 120,
            borderBottomLeftRadius: 32,
            borderBottomRightRadius: 32,
            borderWidth: 1.5,
            borderColor: 'rgba(255,255,255,0.3)',
            borderTopWidth: 0,
            justifyContent: 'flex-end',
            alignItems: 'center',
            paddingBottom: 24,
            shadowColor: "#fff",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.2,
            shadowRadius: 15,
          }}
        >
            <View style={{ alignItems: 'center' }}>
                <Feather name="repeat" size={22} color="#fff" style={{ marginBottom: 6 }} />
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700', letterSpacing: 2 }}>EXCHANGE</Text>
            </View>
        </LinearGradient>
      </Animated.View>

      {/* 2. 카드 영역 */}
      <Animated.View
        key={`card-${currentIndex}`}
        {...panResponder.panHandlers}
        style={[
          styles.cardWrapper,
          { 
            shadowColor: primaryColor,
            transform: position.getTranslateTransform(),
            zIndex: 10, 
          },
        ]}
      >
        {currentCard.profileImageUrl ? (
            <ImageBackground
                source={{ uri: currentCard.profileImageUrl }}
                style={[styles.cardGradient, { overflow: 'hidden', borderRadius: 24, padding: 0 }]}
                resizeMode="cover"
            >
                {/* Full-size gray overlay */}
                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    {/* Content Container with original padding */}
                    <View style={{ flex: 1, padding: 28, justifyContent: 'space-between' }}>
                        {/* 좌측 상단: Tikit 이미지 로고 */}
                        <View style={{ position: 'absolute', top: 52, right: 172, opacity: 0.6 }}>
                        <Image 
                            source={require('../../assets/tikit_logo_card1.png')}
                            style={{ width: 200, height: 200, resizeMode: 'contain' }}
                        />
                        </View>

                        {/* 우측 상단: Tikit 로고 */}
                        <View style={{ position: 'absolute', top: 100, right: 32, alignItems: 'flex-end', opacity: 0.9 }}>
                        <Text style={{ 
                            color: '#fff', 
                            fontSize: 32, 
                            fontWeight: '900', 
                            letterSpacing: 3,
                            textShadowColor: 'rgba(0,0,0,0.5)',
                            textShadowOffset: { width: 0, height: 2 },
                            textShadowRadius: 4,
                        }}>TIKIT</Text>
                        <Text style={{ 
                            color: 'rgba(255,255,255,0.85)', 
                            fontSize: 13, 
                            fontWeight: '500', 
                            letterSpacing: 2, 
                            marginTop: 2,
                            fontStyle: 'italic',
                            textShadowColor: 'rgba(0,0,0,0.5)',
                            textShadowRadius: 3
                        }}>Smart Card</Text>
                        </View>

                        {/* 명함 정보 (Big Font) */}
                        <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 24 }}> 
                        <Text 
                            adjustsFontSizeToFit
                            numberOfLines={1}
                            style={{ 
                            color: '#fff', 
                            fontSize: 52, 
                            fontWeight: '800', 
                            marginBottom: 16, 
                            letterSpacing: -1.5,
                            textShadowColor: 'rgba(0,0,0,0.5)',
                            textShadowOffset: { width: 0, height: 1 },
                            textShadowRadius: 5
                        }}>
                            {displayData.name}
                        </Text>
                        
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                            {displayData.position ? (
                                <>
                                    <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.95)', fontWeight: '600', marginRight: 10, textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 }}>
                                        {displayData.position}
                                    </Text>
                                    <View style={{ width: 1.5, height: 16, backgroundColor: 'rgba(255,255,255,0.5)', marginRight: 10 }} />
                                </>
                            ) : null}
                            <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.85)', fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 }}>
                                {displayData.company}
                            </Text>
                        </View>

                        {/* 상세 정보 */}
                        <View style={{ 
                            marginTop: 24, 
                            paddingTop: 24, 
                            borderTopWidth: 1, 
                            borderTopColor: 'rgba(255,255,255,0.3)' 
                        }}>
                            {displayData.phone ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                                    <View style={{ 
                                        width: 32, height: 32, borderRadius: 16, 
                                        backgroundColor: 'rgba(255,255,255,0.2)', 
                                        alignItems: 'center', justifyContent: 'center', 
                                        marginRight: 12 
                                    }}>
                                        <Feather name="smartphone" size={16} color="#fff" />
                                    </View>
                                    <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 17, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 }}>{displayData.phone}</Text>
                                </View>
                            ) : null}
                            
                            {displayData.email ? (
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <View style={{ 
                                        width: 32, height: 32, borderRadius: 16, 
                                        backgroundColor: 'rgba(255,255,255,0.2)', 
                                        alignItems: 'center', justifyContent: 'center', 
                                        marginRight: 12 
                                    }}>
                                        <Feather name="mail" size={16} color="#fff" />
                                    </View>
                                    <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 17, fontWeight: '500', textShadowColor: 'rgba(0,0,0,0.5)', textShadowRadius: 3 }}>{displayData.email}</Text>
                                </View>
                            ) : null}
                        </View>
                        </View>

                        {/* 반짝이 효과 (이미지 위에도 적용) - Overlay 내부에 포함 */}
                        <Animated.View
                            style={[
                                styles.shine,
                                { transform: [{ translateX: shineX }, { skewX: '-20deg' }] }
                            ]}
                        >
                            <LinearGradient
                                colors={[
                                'transparent',
                                'rgba(255,255,255,0.1)',
                                'rgba(255,255,255,0.4)',
                                'rgba(255,255,255,0.1)',
                                'transparent',
                                ]}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 0 }}
                                style={{ flex: 1 }}
                            />
                        </Animated.View>
                    </View>
                </View>
            </ImageBackground>

        ) : (
        <LinearGradient
          colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            {/* 좌측 상단: Tikit 이미지 로고 */}
            <View style={{ position: 'absolute', top: 52, right: 172, opacity: 0.6 }}>
              <Image 
                source={require('../../assets/tikit_logo_card1.png')}
                style={{ width: 200, height: 200, resizeMode: 'contain' }}
              />
            </View>

            {/* 우측 상단: Tikit 로고 */}
            <View style={{ position: 'absolute', top: 100, right: 32, alignItems: 'flex-end', opacity: 0.9 }}>
              <Text style={{ 
                color: '#fff', 
                fontSize: 32, 
                fontWeight: '900', 
                letterSpacing: 3,
                textShadowColor: 'rgba(0,0,0,0.2)',
                textShadowOffset: { width: 0, height: 2 },
                textShadowRadius: 4,
              }}>TIKIT</Text>
              <Text style={{ 
                color: 'rgba(255,255,255,0.85)', 
                fontSize: 13, 
                fontWeight: '500', 
                letterSpacing: 2, 
                marginTop: 2,
                fontStyle: 'italic'
              }}>Smart Card</Text>
            </View>

            {/* 명함 정보 (Big Font) */}
            <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 24, paddingHorizontal: 24 }}>
              <Text 
                adjustsFontSizeToFit
                numberOfLines={1}
                style={{ 
                  color: '#fff', 
                  fontSize: 52, // Much larger
                  fontWeight: '800', 
                  marginBottom: 16, 
                  letterSpacing: -1.5,
                  // lineHeight: 60 // 제거 (adjustsFontSizeToFit 충돌 방지)
              }}>
                {displayData.name}
              </Text>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
                  {displayData.position ? (
                    <>
                        <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.95)', fontWeight: '600', marginRight: 10 }}>
                            {displayData.position}
                        </Text>
                        <View style={{ width: 1.5, height: 16, backgroundColor: 'rgba(255,255,255,0.5)', marginRight: 10 }} />
                    </>
                  ) : null}
                  <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.85)', fontWeight: '600' }}>
                    {displayData.company}
                  </Text>
              </View>

              {/* 상세 정보 */}
              <View style={{ 
                  marginTop: 24, 
                  paddingTop: 24, 
                  borderTopWidth: 1, 
                  borderTopColor: 'rgba(255,255,255,0.15)' 
              }}>
                  {displayData.phone ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
                          <View style={{ 
                              width: 32, height: 32, borderRadius: 16, 
                              backgroundColor: 'rgba(255,255,255,0.1)', 
                              alignItems: 'center', justifyContent: 'center', 
                              marginRight: 12 
                          }}>
                              <Feather name="smartphone" size={16} color="#fff" />
                          </View>
                          <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 17, fontWeight: '500' }}>{displayData.phone}</Text>
                      </View>
                  ) : null}
                  
                  {displayData.email ? (
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <View style={{ 
                              width: 32, height: 32, borderRadius: 16, 
                              backgroundColor: 'rgba(255,255,255,0.1)', 
                              alignItems: 'center', justifyContent: 'center', 
                              marginRight: 12 
                          }}>
                              <Feather name="mail" size={16} color="#fff" />
                          </View>
                          <Text style={{ color: 'rgba(255,255,255,0.95)', fontSize: 17, fontWeight: '500' }}>{displayData.email}</Text>
                      </View>
                  ) : null}
              </View>
            </View>

            {/* 반짝이 효과 복구 */}
            <Animated.View
              style={[
                styles.shine,
                { transform: [{ translateX: shineX }, { skewX: '-20deg' }] }
              ]}
            >
              <LinearGradient
                colors={[
                  'transparent',
                  'rgba(255,255,255,0.1)',
                  'rgba(255,255,255,0.6)',
                  'rgba(255,255,255,0.1)',
                  'transparent',
                ]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>
          </LinearGradient>
        )}
      </Animated.View>
    </View>
  );
}

