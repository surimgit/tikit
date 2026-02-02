<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Dimensions } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, withTiming, interpolate, Extrapolate } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { BusinessCard } from '@/types';
import { exchangeCardStyles as styles } from '@/styles/exchangeCard.styles';
import { cardDesigns } from '@/utils/cardDesign';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ExchangeCardProps {
  cards: Partial<BusinessCard>[];
  onSwipeUp: () => void;
=======
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, PanResponder } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { getCardDesign } from '@/utils/cardDesign';
import { exchangeCardStyles } from '@/styles/exchangeCard.styles';
import type { MyCardSummary } from '@/types/mycard';

const styles = exchangeCardStyles;

interface ExchangeCardProps {
  cards: Partial<MyCardSummary>[];
  onSwipeUp: (cardId?: number) => void;
>>>>>>> 4b912047f9b551882a09afbe18debfdd3a5ec93a
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function ExchangeCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: ExchangeCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (onCardChange) {
      onCardChange(currentIndex);
    }
  }, [currentIndex, onCardChange]);

  const currentCard = cards[currentIndex] || {
<<<<<<< HEAD
    name: '내 명함이 없습니다',
    company: 'TIKIT',
    position: 'Smart Card',
    designType: 'blue' as const
  };

  const design = cardDesigns[currentCard.designType || 'blue'] || cardDesigns.blue;

  // 제스처 핸들링
  const panGesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
      translateY.value = e.translationY;
    })
    .onEnd((e) => {
      // 위로 스와이프 (교환)
      if (e.translationY < -150 && Math.abs(e.translationY) > Math.abs(e.translationX)) {
        runOnJS(onSwipeUp)();
        translateY.value = withSpring(0);
        translateX.value = withSpring(0);
      } 
      // 좌우 스와이프 (카드 변경)
      else if (Math.abs(e.translationX) > 100) {
        if (e.translationX < 0 && currentIndex < cards.length - 1) {
          runOnJS(setCurrentIndex)(currentIndex + 1);
        } else if (e.translationX > 0 && currentIndex > 0) {
          runOnJS(setCurrentIndex)(currentIndex - 1);
=======
    nickname: '홍길동',
    organization: 'Smart Connect',
    position: '프로덕트 매니저',
    cardType: 'blue' as const,
  };

  const cardDesign = getCardDesign(currentCard.cardType || 'blue');

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      translateY.value = gesture.dy;
      translateX.value = gesture.dx;
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dy < -100) {
        // 상단 스와이프: 현재 선택된 명함 ID 함께 전달
        onSwipeUp((currentCard as any)?.cardId);
      } else if (Math.abs(gesture.dx) > 100) {
        const direction = gesture.dx > 0 ? -1 : 1;
        const nextIndex = currentIndex + direction;
        if (nextIndex >= 0 && nextIndex < cards.length) {
          setCurrentIndex(nextIndex);
>>>>>>> 4b912047f9b551882a09afbe18debfdd3a5ec93a
        }
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      } else {
        // 복귀
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    });

  const cardStyle = useAnimatedStyle(() => {
    const rotate = interpolate(
      translateX.value,
      [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
      [-10, 0, 10],
      Extrapolate.CLAMP
    );

    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { rotate: `${rotate}deg` },
      ],
    };
  });

  const animatedHintStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(translateY.value, [-100, 0], [0, 1], Extrapolate.CLAMP),
    };
  });

  return (
    <View style={styles.container}>
<<<<<<< HEAD
      {/* 힌트 영역 */}
      {!isReady && (
        <Animated.View style={[styles.header, animatedHintStyle]}>
          <Text style={styles.swipeHint}>위로 올려서 교환하기</Text>
          <Text style={{ fontSize: 24, color: '#A78BFA' }}>⬆️</Text>
=======
      <View style={styles.header}>
        <View style={styles.wifiIndicator}>
          <Text style={styles.wifiIcon}>📶</Text>
          <Text style={styles.wifiText}>NFC 대기 중</Text>
        </View>
        <Text style={styles.swipeHint}>위로 스와이프하여 교환 시작</Text>
      </View>

      <View style={styles.cardContainer}>
        <Animated.View style={[styles.card, animatedStyle]} {...panResponder.panHandlers}>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => onCardClick?.(currentIndex)}
            style={[styles.cardContent, { backgroundColor: cardDesign.bg }]}
          >
            <View style={styles.cardInfo}>
              <Text style={styles.name}>{currentCard.nickname}</Text>
              <Text style={styles.position}>{currentCard.position}</Text>
              <Text style={styles.company}>{currentCard.organization}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.cardCount}>{currentIndex + 1} / {cards.length}</Text>
            </View>
          </TouchableOpacity>
>>>>>>> 4b912047f9b551882a09afbe18debfdd3a5ec93a
        </Animated.View>
      )}

      {/* 카드 영역 */}
      <GestureDetector gesture={panGesture}>
        <Animated.View style={[styles.cardContainer, cardStyle]}>
          <View style={[styles.card, { backgroundColor: design.bg, borderRadius: 24, overflow: 'hidden' }]}>
            {/* 배경 그라데이션 */}
             <LinearGradient
              colors={[design.bg, design.accentColor]}
              style={styles.cardContent}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.cardHeader}>
                <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' }}>
                  <Text style={{ fontSize: 30 }}>👤</Text>
                </View>
                <Text style={{ color: 'rgba(255,255,255,0.8)', fontWeight: 'bold' }}>TIKIT</Text>
              </View>

              <View style={{ marginTop: 20 }}>
                <Text style={{ fontSize: 32, fontWeight: 'bold', color: 'white' }}>{currentCard.name}</Text>
                <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
                  {(currentCard.tags || []).map((tag, i) => (
                    <Text key={i} style={{ color: 'rgba(255,255,255,0.8)' }}>#{tag}</Text>
                  ))}
                </View>
              </View>

              <View style={{ marginTop: 20 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 5 }}>
                  <Text style={{ fontSize: 18, marginRight: 8 }}>🏢</Text>
                  <Text style={{ fontSize: 20, color: 'white', fontWeight: '600' }}>{currentCard.company}</Text>
                </View>
                <Text style={{ fontSize: 18, color: 'rgba(255,255,255,0.9)', paddingLeft: 30 }}>{currentCard.position}</Text>
              </View>

            </LinearGradient>
          </View>
        </Animated.View>
      </GestureDetector>

      {/* 페이지 인디케이터 */}
      {cards.length > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', paddingBottom: 20, gap: 8 }}>
          {cards.map((_, idx) => (
            <View 
              key={idx} 
              style={{ 
                width: 8, 
                height: 8, 
                borderRadius: 4, 
                backgroundColor: idx === currentIndex ? design.accentColor : '#4B5563' 
              }} 
            />
          ))}
        </View>
      )}
    </View>
  );
}
