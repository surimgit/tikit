import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { accessPassCardStyles as styles, CARD_WIDTH, CARD_HEIGHT } from '@/styles/components/accessPassCard.styles';

interface AccessPassCardProps {
  cards: any[];
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function AccessPassCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: AccessPassCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const position = useRef(new Animated.ValueXY()).current;

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 텍스트 pulse 애니메이션
  const pulseScale = useRef(new Animated.Value(1)).current;

  const currentCard = cards[currentIndex] || {
    name: '홍길동',
    company: 'SSAFY',
    position: 'Developer',
    category: 'work',
  };

  // 반짝이 효과 애니메이션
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

  // ExchangeCard와 동일한 PanResponder
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: (_, gesture) => {
        return Math.abs(gesture.dy) > Math.abs(gesture.dx);
      },
      onMoveShouldSetPanResponderCapture: (_, gesture) => {
        return Math.abs(gesture.dy) > 5;
      },
      onPanResponderGrant: () => {
        console.log('Pan gesture started');
      },
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          position.setValue({ x: 0, y: gesture.dy });
        }
      },
      onPanResponderRelease: (_, gesture) => {
        console.log('Pan gesture released:', gesture.dy, gesture.dx);

        // 탭 감지 - 출입증은 탭해도 아무 일 없음 (상세 페이지로 이동하지 않음)
        if (Math.abs(gesture.dy) < 10 && Math.abs(gesture.dx) < 10) {
          console.log('Tap detected on AccessPass - No action');
          // 출입증 탭 시 아무것도 하지 않음
          return;
        }

        // 위로 스와이프
        if (gesture.dy < -100) {
          console.log('Swipe up detected!');
          Animated.timing(position, {
            toValue: { x: 0, y: -800 },
            duration: 300,
            useNativeDriver: false,
          }).start(() => {
            onSwipeUp();
            setTimeout(() => position.setValue({ x: 0, y: 0 }), 500);
          });
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  const handleNext = () => {
    if (currentIndex < cards.length - 1) {
      const newIndex = currentIndex + 1;
      setCurrentIndex(newIndex);
      onCardChange?.(newIndex);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1;
      setCurrentIndex(newIndex);
      onCardChange?.(newIndex);
    }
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
        {...panResponder.panHandlers}
        style={[
          styles.cardWrapper,
          { transform: position.getTranslateTransform() },
        ]}
      >
        <LinearGradient
          colors={['#FFFFFF', '#E5E7EB', '#D1D5DB']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={styles.bgCircleTop} />
          <View style={styles.bgCircleBottom} />

          <View style={styles.header}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={42} color="#6B7280" />
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.brandTitle}>TIKIT</Text>
              <Text style={styles.brandSub}>Access Pass</Text>
            </View>
          </View>

          <View style={styles.content}>
            <View>
              <Text style={styles.name}>{currentCard.name}</Text>
              <Text style={styles.passTypeText}>출입증</Text>
            </View>

            <View style={styles.info}>
              <View style={styles.row}>
                <Ionicons name="business" size={22} color="#4B5563" />
                <Text style={styles.company}>{currentCard.company}</Text>
              </View>
              <Text style={styles.position}>{currentCard.position}</Text>
            </View>
          </View>

          <View style={styles.footer}>
            <View style={styles.separator} />
            <View style={styles.bar} />
          </View>

          <View style={styles.watermark}>
            <Feather name="wifi" size={130} color="rgba(0,0,0,0.05)" />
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

          {/* 화살표 버튼 (고정) */}
          {currentIndex < cards.length - 1 && (
            <TouchableOpacity onPress={handleNext} style={styles.navButtonRight}>
              <Feather name="chevron-right" size={28} color="#4B5563" />
            </TouchableOpacity>
          )}

          {currentIndex > 0 && (
            <TouchableOpacity onPress={handlePrev} style={styles.navButtonLeft}>
              <Feather name="chevron-left" size={28} color="#4B5563" />
            </TouchableOpacity>
          )}
        </LinearGradient>
      </Animated.View>
    </View>
  );
}