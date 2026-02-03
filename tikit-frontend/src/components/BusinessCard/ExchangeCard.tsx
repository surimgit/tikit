import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, PanResponder, Dimensions } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, interpolate, Extrapolate, runOnJS } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient'; // Ensure expo-linear-gradient is installed
import { getCardDesign } from '@/utils/cardDesign';
import { exchangeCardStyles } from '@/styles/shared/exchangeCard.styles';
import type { MyCardSummary } from '@/types/mycard';
import { Ionicons } from '@expo/vector-icons';

const styles = exchangeCardStyles;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface ExchangeCardProps {
  cards: Partial<MyCardSummary>[];
  onSwipeUp: (cardId?: number) => void;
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
    nickname: '홍길동',
    organization: 'Smart Connect',
    position: '프로덕트 매니저',
    cardType: 'blue' as const,
  };

  const cardDesign = getCardDesign((currentCard.cardType as string) || 'blue');

  const updateIndex = (nextIndex: number) => {
    setCurrentIndex(nextIndex);
  };

  const handleSwipeUp = (id?: number) => {
    onSwipeUp(id);
  };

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
        runOnJS(handleSwipeUp)((currentCard as any)?.cardId);
        // Reset position after swipe
        translateY.value = withSpring(0); 
        translateX.value = withSpring(0);
      } else if (Math.abs(gesture.dx) > 100) {
        const direction = gesture.dx > 0 ? -1 : 1;
        const nextIndex = currentIndex + direction;
        if (nextIndex >= 0 && nextIndex < cards.length) {
          runOnJS(updateIndex)(nextIndex);
        }
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      } else {
        // 복귀
        translateX.value = withSpring(0);
        translateY.value = withSpring(0);
      }
    },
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

  return (
    <View style={styles.container}>
      <View style={styles.guideContainer}>
        <View style={styles.guideBanner}>
            <Text style={styles.guideBannerText}>
             {isReady ? 'NFC 교환 준비 완료' : 'NFC 대기 중...'} 
            </Text>
        </View>
        <Text style={styles.guideText}>위로 스와이프하여 교환 시작</Text>
      </View>

      <Animated.View style={[styles.cardWrapper, cardStyle]} {...panResponder.panHandlers}>
         <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => onCardClick?.(currentIndex)}
            style={{ flex: 1 }}
         >
            <LinearGradient
              colors={[cardDesign.bg, '#4B5563']}
              style={styles.cardGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={styles.header}>
                <View style={styles.profileCircle}>
                  <Text style={{ fontSize: 30 }}>{cardDesign.emoji}</Text>
                </View>
                <View style={styles.logoBox}>
                     <Text style={styles.logoTitle}>TIKIT</Text>
                     <Text style={styles.logoSub}>Digital Business Card</Text>
                </View>
              </View>

              <View style={styles.body}>
                <Text style={styles.nameText}>{currentCard.nickname || '이름 없음'}</Text>
                <View style={styles.tagRow}>
                  {currentCard.tags && (
                    typeof currentCard.tags === 'string' 
                      ? currentCard.tags.split(',') 
                      : []
                  ).map((tag, i) => (
                    <Text key={i} style={styles.tagText}>#{tag.trim()}</Text>
                  ))}
                </View>
              </View>

              <View style={styles.footer}>
                <View style={styles.companyRow}>
                  <Ionicons name="briefcase-outline" size={20} color="white" />
                  <Text style={styles.companyText}>{currentCard.organization}</Text>
                </View>
                <Text style={styles.positionText}>{currentCard.position}</Text>
              </View>
              
              <View style={styles.decoBar} />
              <View style={styles.shine} />

            </LinearGradient>
         </TouchableOpacity>
      </Animated.View>

      {/* 페이지 인디케이터 */}
      {cards.length > 1 && (
        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 20, gap: 8 }}>
          {cards.map((_, idx) => (
            <View 
              key={idx} 
              style={{ 
                width: 8, 
                height: 8, 
                borderRadius: 4, 
                backgroundColor: idx === currentIndex ? cardDesign.bg : '#4B5563' 
              }} 
            />
          ))}
        </View>
      )}
    </View>
  );
}
