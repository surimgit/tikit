import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions, PanResponder } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withRepeat, 
  withSequence,
  interpolate,
  Extrapolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { accessPassStyles as styles } from '@/styles/accessPass.styles';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AccessPassCardProps {
  cards: Partial<BusinessCard>[];
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function AccessPassCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: AccessPassCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const translateY = useSharedValue(0);
  const arrowY = useSharedValue(0);
  const shinePosition = useSharedValue(-SCREEN_WIDTH);

  const currentCard = cards[currentIndex] || {
    name: '홍길동',
    company: 'SSAFY',
    position: 'Developer',
  };

  const displayName = (currentCard as any)?.nickname || currentCard?.name || '이름 없음';
  const displayCompany = (currentCard as any)?.organization || currentCard?.company || '회사 없음';
  const displayPosition = currentCard?.position || '직책 없음';

  // Arrow animation
  useEffect(() => {
    if (!isReady) {
      arrowY.value = withRepeat(
        withSequence(
          withSpring(-12, { damping: 15, stiffness: 100 }),
          withSpring(0, { damping: 15, stiffness: 100 })
        ),
        -1,
        false
      );
    }
  }, [isReady]);

  // Shine animation
  useEffect(() => {
    shinePosition.value = withRepeat(
      withSequence(
        withSpring(-SCREEN_WIDTH, { duration: 0 } as any),
        withSpring(SCREEN_WIDTH * 2, { 
          duration: 3000,
          damping: 100,
          stiffness: 50
        } as any)
      ),
      -1,
      false
    );
  }, []);

  // Reset card when cancelled
  const prevIsReady = useRef(isReady);
  useEffect(() => {
    if (prevIsReady.current && !isReady) {
      translateY.value = withSpring(0);
    }
    prevIsReady.current = isReady;
  }, [isReady]);

  // PanResponder - 수직 스와이프만 허용 (출입증은 1개만 사용)
  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      // 수직 스와이프만 허용
      translateY.value = gesture.dy;
    },
    onPanResponderRelease: (_, gesture) => {
      // 위로 스와이프 시 NFC 태깅
      if (gesture.dy < -100 && gesture.vy < -0.5) {
        onSwipeUp();
      }
      translateY.value = withSpring(0);
    },
  });

  // Animated styles
  const cardAnimatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      translateY.value,
      [-200, 0],
      [0.5, 1],
      Extrapolate.CLAMP
    );
    const scale = interpolate(
      translateY.value,
      [-200, 0],
      [0.9, 1],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateY: translateY.value },
        { scale },
      ],
      opacity,
    };
  });

  const arrowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: arrowY.value }],
  }));

  const shineAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shinePosition.value },
      { skewX: '-12deg' },
    ],
  }));

  useEffect(() => {
    onCardChange?.(currentIndex);
  }, [currentIndex, onCardChange]);

  return (
    <View style={styles.container}>
      {/* Arrow hint */}
      {!isReady && (
        <View style={styles.arrowContainer}>
          <Animated.View style={arrowAnimatedStyle}>
            <Ionicons name="arrow-up" size={40} color="#A0AEC0" />
          </Animated.View>
          <Text style={styles.arrowText}>위로 올려서 태그하기</Text>
        </View>
      )}

      {/* Card */}
      <View style={styles.cardContainer}>
        <Animated.View
          key={currentIndex}
          style={[styles.card, cardAnimatedStyle]}
          {...panResponder.panHandlers}
        >
          {/* Shadow layers */}
          <View style={styles.shadowLayer1} />
          <View style={styles.shadowLayer2} />

          {/* Main card - Silver gradient */}
          <LinearGradient
            colors={['#A8B2C1', '#CBD5E0', '#A8B2C1']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            locations={[0, 0.5, 1]}
            style={styles.cardContent}
          >
          {/* Glossy overlay */}
          <LinearGradient
            colors={['rgba(255,255,255,0.3)', 'transparent', 'transparent']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.glossyOverlay}
          />

          {/* Background circles */}
          <View style={styles.bgPattern}>
            <View style={styles.bgCircle1} />
            <View style={styles.bgCircle2} />
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => onCardClick?.(currentIndex)}
            style={styles.cardTouchable}
          >
            {/* 좌측 상단 - 프로필 사진 */}
            <View style={styles.profileSection}>
              <View style={styles.profilePhoto}>
                <Ionicons name="person" size={48} color="#FFFFFF" />
              </View>
            </View>

            {/* 우측 상단 - TIKIT 브랜딩 */}
            <View style={styles.tikitBranding}>
              <Text style={styles.tikitBrandText}>TIKIT</Text>
              <Text style={styles.tikitSubText}>Access Pass</Text>
            </View>

            {/* 하단 - 출입증 정보 */}
            <View style={styles.cardInfoSection}>
              {/* 이름 (크게) */}
              <Text style={styles.nameText}>{displayName}</Text>
              
              {/* 출입증 라벨 */}
              <Text style={styles.passLabel}>출입증</Text>

              {/* 회사 정보 (아이콘 + 회사명 같은 줄) */}
              <View style={styles.companyRow}>
                <Ionicons name="business" size={20} color="rgba(255,255,255,0.9)" />
                <Text style={styles.companyText}>{displayCompany}</Text>
              </View>

              {/* 직책 (들여쓰기) */}
              <Text style={styles.positionText}>{displayPosition}</Text>

              {/* Bottom Accent Line */}
              <LinearGradient
                colors={['rgba(255,255,255,0.8)', 'transparent']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.accentLine}
              />
            </View>
          </TouchableOpacity>

          {/* Shine effect */}
          <Animated.View style={[styles.shineEffect, shineAnimatedStyle]} />
        </LinearGradient>
      </Animated.View>
      </View>
    </View>
  );
}
