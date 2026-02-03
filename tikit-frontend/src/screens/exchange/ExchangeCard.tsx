import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  PanResponder,
  Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { MyCardSummary } from '@/types/mycard';
import { exchangeCardStyles as styles, CARD_WIDTH, CARD_HEIGHT } from '@/styles/exchangeCard.styles';

interface ExchangeCardProps {
  cards: Partial<MyCardSummary>[];
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function ExchangeCard({
  cards,
  onSwipeUp,
  isReady,
  onCardClick,
  onCardChange,
}: ExchangeCardProps) {
  const [currentIndex, setCurrentIndex] = React.useState(0);
  const currentIndexRef = useRef(0); // 최신 값을 유지하기 위한 ref
  const position = useRef(new Animated.ValueXY()).current;

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 텍스트 pulse 애니메이션
  const pulseScale = useRef(new Animated.Value(1)).current;

  const currentCard = cards[currentIndex] || {};
  const displayName = currentCard.nickname || '명함을 만들어주세요';
  const displayCompany = currentCard.organization || '회사명';
  const displayPosition = currentCard.position || '직책';
  const displayTags = ['Developer', 'PM'];

  const getGradientColors = (designType?: string | number): string[] => {
    // 1. 숫자형일 경우 문자열 ID로 변환
    let typeStr = designType;
    if (typeof designType === 'number') {
        const designs = ['blue', 'purple', 'green', 'orange', 'pink', 'red'];
        // 1-based index assumed from backend
        const idx = (designType - 1) % designs.length;
        typeStr = designs[idx >= 0 ? idx : 0];
    }

    switch (typeStr) {
      case 'blue': return ['#6366F1', '#8B5CF6'];
      case 'green': return ['#10B981', '#3B82F6'];
      case 'orange': return ['#F97316', '#FB923C']; // Added Orange
      case 'pink': return ['#EC4899', '#DB2777']; // Added Pink (Magenta)
      case 'red': return ['#EF4444', '#F97316'];
      case 'brown': return ['#92400E', '#DC2626'];
      case 'purple': return ['#7C3AED', '#EC4899'];
      default: return ['#6366F1', '#8B5CF6'];
    }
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
    Animated.loop(
      Animated.timing(shineX, {
        toValue: CARD_WIDTH * 2,
        duration: 2500,
        useNativeDriver: true,
      })
    ).start();
  }, []);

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
      <View style={styles.container}>
        <View style={[styles.cardWrapper, { justifyContent: 'center', alignItems: 'center' }]}>
          <LinearGradient
            colors={['#6366F1', '#8B5CF6']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <Feather name="credit-card" size={64} color="rgba(255,255,255,0.5)" />
              <Text style={{ color: '#fff', fontSize: 18, fontWeight: '600', marginTop: 20 }}>
                명함을 만들어주세요
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.7)', fontSize: 14, marginTop: 8 }}>
                우측 상단 메뉴에서 명함 생성
              </Text>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* 안내 배너 - 헤더에서 내려오는 느낌 */}
      {!isReady && (
        <View style={styles.guideContainer}>
          <LinearGradient
            colors={[hexToRgba(primaryColor, 0.18), hexToRgba(primaryColor, 0.06), 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.guideBanner}
          >
            <Animated.Text style={[styles.guideBannerText, { transform: [{ scale: pulseScale }] }]}>
              위로 올려서 교환
            </Animated.Text>
          </LinearGradient>
        </View>
      )}

      {/* 2. 카드 영역 */}
      <Animated.View
        key={`card-${currentIndex}`}
        {...panResponder.panHandlers}
        style={[
          styles.cardWrapper,
          { 
            shadowColor: primaryColor,
            transform: position.getTranslateTransform(),
          },
        ]}
      >
        <LinearGradient
          colors={gradientColors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.cardGradient}
          >
            {/* 상단: 프로필 & 로고 */}
            <View style={styles.header}>
              <View style={styles.profileCircle}>
                <Feather name="user" size={48} color="#fff" />
              </View>
              <View style={styles.logoBox}>
                <Text style={styles.logoTitle}>TIKIT</Text>
                <Text style={styles.logoSub}>Smart Card</Text>
              </View>
            </View>

            {/* 중단: 이름 & 태그 */}
            <View style={styles.body}>
              <Text style={styles.nameText}>{displayName}</Text>
              <View style={styles.tagRow}>
                {displayTags.map((tag, i) => (
                  <Text key={i} style={styles.tagText}>#{tag}</Text>
                ))}
              </View>
            </View>

            {/* 하단: 회사 정보 */}
            <View style={styles.footer}>
              <View style={styles.companyRow}>
                <Feather name="briefcase" size={20} color="rgba(255,255,255,0.9)" />
                <Text style={styles.companyText}>{displayCompany}</Text>
              </View>
              <Text style={styles.positionText}>{displayPosition}</Text>
            </View>

            {/* 디자인 데코레이션 (왼쪽 하단 바) */}
            <View style={styles.decoBar} />

            {/* 반짝이 효과 */}
            <Animated.View
              style={[
                styles.shine,
                { transform: [{ translateX: shineX }, { skewX: '-20deg' }] }
              ]}
            >
              <LinearGradient
                colors={['transparent', 'rgba(255,255,255,0.4)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ flex: 1 }}
              />
            </Animated.View>
          </LinearGradient>
      </Animated.View>
    </View>
  );
}

