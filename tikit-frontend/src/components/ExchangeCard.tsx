import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, PanResponder } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate } from 'react-native-reanimated';
import { BusinessCard } from '../types/index';
import { getCategoryDesign } from '../utils/cardDesign';

interface ExchangeCardProps {
  cards: Partial<BusinessCard>[];
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export function ExchangeCard({ cards, onSwipeUp, isReady, onCardClick, onCardChange }: ExchangeCardProps) {
  const [currentIndex, setCurrentIndex] = useState(0); // 현재 명함의 인덱스
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);

  const currentCard = cards[currentIndex] || {
    name: '홍길동',
    company: 'Smart Connect',
    position: '프로덕트 매니저',
    category: 'work' as const
  };

  const cardDesign = getCategoryDesign(currentCard.category || 'work');

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gesture) => {
      translateY.value = gesture.dy;
      translateX.value = gesture.dx;
    },
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dy < -100) {
        onSwipeUp();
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
            <View style={styles.cardHeader}>
              <Text style={styles.categoryBadge}>{cardDesign.label}</Text>
              <Text style={styles.categoryIcon}>{cardDesign.iconEmoji}</Text>
            </View>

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

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: {
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  wifiIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1F2937',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  wifiIcon: { fontSize: 16 },
  wifiText: {
    color: '#10B981',
    fontSize: 14,
    fontWeight: '600',
  },
  swipeHint: {
    color: '#9CA3AF',
    fontSize: 12,
  },
  cardContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: SCREEN_WIDTH - 60,
    height: 400,
  },
  cardContent: {
    flex: 1,
    borderRadius: 24,
    padding: 24,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  categoryIcon: { fontSize: 24 },
  cardInfo: {
    gap: 8,
  },
  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  position: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  company: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  cardFooter: {
    alignItems: 'flex-end',
  },
  cardCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
  },
  navigation: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 24,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#1F2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  navButtonDisabled: {
    opacity: 0.3,
  },
  navButtonText: {
    color: '#FFFFFF',
    fontSize: 24,
  },
  instructions: {
    padding: 20,
    gap: 8,
    alignItems: 'center',
  },
  instructionText: {
    color: '#6B7280',
    fontSize: 12,
  },
});
