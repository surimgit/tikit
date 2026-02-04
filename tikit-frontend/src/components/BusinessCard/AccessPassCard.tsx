import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  PanResponder,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { accessPassCardStyles as styles, CARD_WIDTH } from '@/styles/components/BusinessCard/accessPassCard.styles';

interface AccessPassCardProps {
  cards: any[];
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

export function AccessPassCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: AccessPassCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const position = useRef(new Animated.ValueXY()).current;

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 텍스트 pulse 애니메이션
  const pulseScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // 반짝이 효과 애니메이션
    const shineLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(shineX, {
          toValue: CARD_WIDTH,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(shineX, {
          toValue: -CARD_WIDTH,
          duration: 0,
          useNativeDriver: false,
        }),
      ])
    );

    // 텍스트 pulse 애니메이션
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseScale, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: false,
        }),
        Animated.timing(pulseScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: false,
        }),
      ])
    );

    shineLoop.start();
    pulseLoop.start();

    return () => {
      shineLoop.stop();
      pulseLoop.stop();
    };
  }, []);

  // ... (previous imports and setup)

  const currentCard = cards[currentIndex] || {};
  const displayName = currentCard.nickname || '명함을 만들어주세요';
  const displayCompany = currentCard.organization || '회사명';
  const displayPosition = currentCard.position || '직책';
  const displayTags = ['Developer', 'PM']; // 태그 데이터가 없어서 임시 고정

  // ExchangeCard와 동일한 PanResponder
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
        // 탭 감지
        if (Math.abs(gesture.dy) < 10 && Math.abs(gesture.dx) < 10) {
          if (onCardClick) {
            onCardClick(currentIndexRef.current);
          }
          return;
        }

        const isHorizontalSwipe = Math.abs(gesture.dx) > Math.abs(gesture.dy);

        if (isHorizontalSwipe && Math.abs(gesture.dx) > 50) {
          const currentIdx = currentIndexRef.current;
          const direction = gesture.dx > 0 ? 1 : -1;
          let targetIndex = direction > 0 ? currentIdx + 1 : currentIdx - 1;

          // 순환 로직
          if (targetIndex >= cards.length) {
            targetIndex = 0;
          } else if (targetIndex < 0) {
            targetIndex = cards.length - 1;
          }

          animateCardTransition(targetIndex, direction);
          return;
        }

        // 위로 스와이프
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

  return (
    <View style={styles.container}>
      {/* 안내 배너 - 헤더에서 내려오는 느낌 */}
      {!isReady && (
        <View style={styles.guideContainer}>
          <LinearGradient
            colors={['rgba(156,163,175,0.18)', 'rgba(156,163,175,0.06)', 'transparent']}
            start={{ x: 0.5, y: 0 }}
            end={{ x: 0.5, y: 1 }}
            style={styles.guideBanner}
          >
            <Animated.Text style={[styles.guideBannerText, { transform: [{ scale: pulseScale }] }]}>
              위로 올려서 출입
            </Animated.Text>
          </LinearGradient>
        </View>
      )}

      <Animated.View
        key={`card-${currentIndex}`}
        {...panResponder.panHandlers}
        style={[
          styles.cardWrapper,
          { transform: position.getTranslateTransform() },
        ]}
      >
        <LinearGradient
          colors={['#E5E7EB', '#D1D5DB', '#9CA3AF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* 상단: 프로필 & 로고 (ExchangeCard와 동일 구조) */}
          <View style={styles.header}>
            <View style={styles.profileCircle}>
              <Feather name="user" size={48} color="#fff" />
            </View>
            <View style={styles.logoBox}>
              <Text style={styles.logoTitle}>TIKIT</Text>
              <Text style={styles.logoSub}>Digital Access Pass</Text>
            </View>
          </View>

          {/* 중단: 이름 & 태그 (ExchangeCard와 동일 구조) */}
          <View style={styles.body}>
            <Text style={styles.nameText}>{displayName}</Text>
            <View style={styles.tagRow}>
              {displayTags.map((tag, i) => (
                <Text key={i} style={styles.tagText}>#{tag}</Text>
              ))}
            </View>
          </View>

          {/* 하단: 회사 정보 (ExchangeCard와 동일 구조) */}
          <View style={styles.footer}>
            <View style={styles.companyRow}>
              {/* 아이콘 통일 (Feather briefcase) */}
              <Feather name="briefcase" size={20} color="rgba(255,255,255,0.9)" />
              <Text style={styles.companyText}>{displayCompany}</Text>
            </View>
            <Text style={styles.positionText}>{displayPosition}</Text>
          </View>

          {/* 디자인 데코레이션 (왼쪽 하단 바) */}
          <View style={styles.decoBar} />

          {/* 워터마크 (출입증 전용 특징 유지) */}
          <View style={styles.watermark}>
            <Feather name="wifi" size={130} color="rgba(255,255,255,0.05)" />
          </View>

          {/* 반짝이 효과 */}
          <Animated.View
            style={[
              styles.shine,
              { transform: [{ translateX: shineX }, { skewX: '-20deg' }] }
            ]}
          >
            <LinearGradient
              colors={['transparent', 'rgba(255,255,255,0.6)', 'transparent']}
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