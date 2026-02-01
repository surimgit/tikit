import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, PanResponder } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { BusinessCard } from '@/types/index';
import { getCardDesign } from '@/utils/cardDesign';
import { exchangeCardStyles } from '@/styles/exchangeCard.styles';
const styles = exchangeCardStyles;
interface ExchangeCardProps {
  cards: Partial<BusinessCard>[];
  onSwipeUp: (myCardId?: number) => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

export function ExchangeCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: ExchangeCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0); // 현재 명함의 인덱스
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);

  const currentCard = cards[currentIndex] || {
    name: '홍길동',
    company: 'Smart Connect',
    position: '프로덕트 매니저',
    designType: 'blue' as const,
  };

  const cardDesign = getCardDesign(currentCard?.designType || 'blue');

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
        onSwipeUp((currentCard as any)?.id || (currentCard as any)?.cardId);
      } else if (Math.abs(gesture.dx) > 100) {
        const direction = gesture.dx > 0 ? -1 : 1;
        const nextIndex = currentIndex + direction;
        if (nextIndex >= 0 && nextIndex < cards.length) {
          setCurrentIndex(nextIndex);
        }
      }
      translateY.value = withSpring(0);
      translateX.value = withSpring(0);
    },
  });

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(translateY.value, [-200, 0], [0.5, 1]);
    const scale = interpolate(translateY.value, [-200, 0], [0.9, 1]);

    return {
      transform: [
        { translateY: translateY.value },
        { translateX: translateX.value },
        { scale },
      ],
      opacity,
    };
  });

  useEffect(() => {
    onCardChange?.(currentIndex);
  }, [currentIndex, onCardChange]);

  const nextCard = () => {
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const prevCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  return (
    <View style={styles.container}>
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
              <Text style={styles.name}>{currentCard.name}</Text>
              <Text style={styles.position}>{currentCard.position}</Text>
              <Text style={styles.company}>{currentCard.company}</Text>
            </View>

            <View style={styles.cardFooter}>
              <Text style={styles.cardCount}>{currentIndex + 1} / {cards.length}</Text>
            </View>
          </TouchableOpacity>
        </Animated.View>

        {cards.length > 1 && (
          <View style={styles.navigation}>
            <TouchableOpacity
              style={[styles.navButton, currentIndex === 0 && styles.navButtonDisabled]}
              onPress={prevCard}
              disabled={currentIndex === 0}
            >
              <Text style={styles.navButtonText}>←</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.navButton, currentIndex === cards.length - 1 && styles.navButtonDisabled]}
              onPress={nextCard}
              disabled={currentIndex === cards.length - 1}
            >
              <Text style={styles.navButtonText}>→</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.instructions}>
        <Text style={styles.instructionText}>💡 위로 스와이프: 교환 시작</Text>
        <Text style={styles.instructionText}>👆 카드 탭: 상세 보기</Text>
        <Text style={styles.instructionText}>👈👉 좌우 스와이프: 명함 변경</Text>
      </View>
    </View>
  );
}

