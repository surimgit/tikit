import React, { useState, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Animated, PanResponder, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { GuestbookPage } from './GuestbookPage';

interface MyCardDetailProps {
  card: Partial<BusinessCard>;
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
  onViewSharedWith,
  onViewTimeline,
}: MyCardDetailProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const rotateValue = useRef(new Animated.Value(0)).current;
  const { width: screenWidth } = Dimensions.get('window');

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > Math.abs(gestureState.dy) && Math.abs(gestureState.dx) > 10;
      },
      onPanResponderRelease: (_, gestureState) => {
        if (Math.abs(gestureState.dx) > 50) {
          // 플립
          setIsFlipped(!isFlipped);
          Animated.spring(rotateValue, {
            toValue: isFlipped ? 0 : 180,
            useNativeDriver: true,
            tension: 50,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const frontInterpolate = rotateValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });

  const backInterpolate = rotateValue.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  // 색상 그라데이션 가져오기 (스크린샷과 동일)
  const getGradientColors = (designType?: string): string[] => {
    switch (designType) {
      case 'blue': return ['#6366F1', '#8B5CF6']; // 인디고-바이올렛
      case 'green': return ['#10B981', '#3B82F6']; // 초록색-파란색
      case 'red': return ['#EF4444', '#F97316']; // 빨간색-주황색
      case 'brown': return ['#92400E', '#DC2626']; // 갈색-빨간색
      case 'purple': return ['#7C3AED', '#EC4899']; // 보라색-핑크색
      default: return ['#6366F1', '#8B5CF6'];
    }
  };

  const gradientColors = getGradientColors(card.designType);
  // 버튼 색상도 명함 색상과 동일하게
  const buttonColor = gradientColors[0];

  return (
    <View style={styles.container}>
      {/* 상단 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isFlipped ? '방명록' : '내 명함'}</Text>
        <TouchableOpacity onPress={onEdit} style={styles.headerButton}>
          <Feather name="edit-2" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 상단 가이드 텍스트 */}
        <Text style={styles.guideText}>← 스와이프하여 {isFlipped ? '앞면' : '방명록'} 보기 →</Text>

        {/* 플립 카드 컨테이너 */}
        <View style={styles.flipCardContainer}>
          {/* 앞면: 명함 */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.flipCardFront,
              { transform: [{ rotateY: frontInterpolate }] },
            ]}
            {...panResponder.panHandlers}
          >
            <LinearGradient
              colors={gradientColors}
              style={styles.card}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              {/* 카테고리 태그 */}
              <View style={styles.categoryBadge}>
                <Feather name="briefcase" size={12} color="#FFFFFF" />
                <Text style={styles.categoryText}>
                  {card.category === 'work' ? '직장' : card.category || '일반'}
                </Text>
              </View>

              {/* 명함 정보 */}
              <View style={styles.cardInfo}>
                <Text style={styles.cardName}>{card.name}</Text>
                <Text style={styles.cardPosition}>{card.position}</Text>
                <Text style={styles.cardCompany}>{card.company}</Text>
              </View>
            </LinearGradient>
          </Animated.View>

          {/* 뒷면: 방명록 */}
          <Animated.View
            style={[
              styles.flipCard,
              styles.flipCardBack,
              { transform: [{ rotateY: backInterpolate }] },
            ]}
            {...panResponder.panHandlers}
          >
            <View style={styles.guestbookCardContainer}>
              <GuestbookPage primaryColor={buttonColor} />
            </View>
          </Animated.View>
        </View>

        {/* 통계 섹션 */}
        <View style={styles.statsSection}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>5</Text>
            <Text style={styles.statLabel}>방명록</Text>
          </View>
          <TouchableOpacity 
            style={styles.statBox}
            onPress={onViewSharedWith}
          >
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>명함 교환</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.statBox}
            onPress={onViewTimeline}
          >
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>타임라인</Text>
          </TouchableOpacity>
        </View>

        {/* 수정하기 버튼 */}
        <TouchableOpacity
          style={[styles.editButton, { backgroundColor: buttonColor }]}
          onPress={onEdit}
        >
          <Feather name="edit-2" size={18} color="#FFFFFF" />
          <Text style={styles.editButtonText}>명함 정보 수정하기</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1B2E', // 스크린샷과 동일한 다크 배경
  },
  flipCardContainer: {
    height: 430,
    marginBottom: 16,
  },
  flipCard: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backfaceVisibility: 'hidden',
  },
  flipCardFront: {
    zIndex: 2,
  },
  flipCardBack: {
    zIndex: 1,
  },
  guestbookCardContainer: {
    flex: 1,
    backgroundColor: '#252438',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingTop: 20,
    backgroundColor: '#1C1B2E',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  guideText: {
    fontSize: 13,
    color: '#8B8B9A',
    textAlign: 'center',
    marginBottom: 12,
  },
  card: {
    borderRadius: 20,
    padding: 24,
    height: 430,
    justifyContent: 'space-between',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cardInfo: {
    gap: 8,
  },
  cardName: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  cardPosition: {
    fontSize: 17,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 15,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.85)',
  },
  statsSection: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#2B2A3D',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 11,
    color: '#8B8B9A',
    fontWeight: '500',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 6,
  },
  editButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});