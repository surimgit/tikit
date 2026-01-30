import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  Animated,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BusinessCard } from '@/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width * 0.85;
const CARD_HEIGHT = CARD_WIDTH * 1.58;

interface ExchangeCardProps {
  cards: Partial<BusinessCard>[];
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
  const position = useRef(new Animated.ValueXY()).current;

  // 데이터 안전장치 (이름이 없으면 '홍길동' 출력)
  const currentCard = cards[currentIndex] || {};
  const displayName = currentCard.name || '홍길동';
  const displayCompany = currentCard.company || 'Smart Connect';
  const displayPosition = currentCard.position || '프로덕트 매니저';
  const displayTags = currentCard.tags?.length ? currentCard.tags : ['Developer', 'PM'];

  // 위로 밀기 제스처
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          position.setValue({ x: 0, y: gesture.dy });
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -100) {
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
      setCurrentIndex(currentIndex + 1);
      onCardChange?.(currentIndex + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      onCardChange?.(currentIndex - 1);
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. 상단 안내 문구 (깜빡이는 애니메이션 효과는 나중에 추가 가능) */}
      {!isReady && (
        <View style={styles.guideContainer}>
          <View style={styles.guideLine} />
          <Text style={styles.guideText}>위로 올려서 교환</Text>
        </View>
      )}

      {/* 2. 카드 영역 */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.cardWrapper,
          { transform: position.getTranslateTransform() },
        ]}
      >
        <TouchableOpacity
          activeOpacity={0.95}
          onPress={() => onCardClick?.(currentIndex)}
          style={{ flex: 1 }}
        >
          <LinearGradient
            // ✨ 핵심: 사진과 똑같은 쨍한 그라데이션 색상
            colors={['#7C3AED', '#6D28D9', '#4C1D95']} // Violet-500 -> 900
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

            {/* 오른쪽 화살표 버튼 (동그라미) */}
            {currentIndex < cards.length - 1 && (
              <TouchableOpacity onPress={handleNext} style={styles.navButtonRight}>
                <Feather name="chevron-right" size={28} color="#fff" />
              </TouchableOpacity>
            )}
            
            {/* 왼쪽 화살표 (첫 장 아닐 때만) */}
            {currentIndex > 0 && (
              <TouchableOpacity onPress={handlePrev} style={styles.navButtonLeft}>
                <Feather name="chevron-left" size={28} color="#fff" />
              </TouchableOpacity>
            )}

            {/* 디자인 데코레이션 (왼쪽 하단 바) */}
            <View style={styles.decoBar} />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  guideContainer: {
    alignItems: 'center',
    marginBottom: 20,
    gap: 6,
  },
  guideLine: {
    width: 2,
    height: 16,
    backgroundColor: '#A78BFA', // 연보라색
    borderRadius: 1,
  },
  guideText: {
    color: '#E5E7EB',
    fontSize: 14,
    fontWeight: '500',
  },
  cardWrapper: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    // 그림자 효과 찐하게
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12,
  },
  cardGradient: {
    flex: 1,
    borderRadius: 32, // 더 둥글게
    padding: 28,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profileCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.3)', // 반투명 테두리
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    alignItems: 'flex-end',
  },
  logoTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  logoSub: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
  },
  body: {
    marginTop: 20,
  },
  nameText: {
    fontSize: 42, // 이름 엄청 크게!
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  tagRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tagText: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  footer: {
    marginBottom: 30,
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  companyText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  positionText: {
    fontSize: 17,
    color: 'rgba(255,255,255,0.7)',
    paddingLeft: 30, // 아이콘 너비만큼 들여쓰기
  },
  navButtonRight: {
    position: 'absolute',
    right: 20,
    top: '55%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.2)', // 반투명 검정 배경
    alignItems: 'center',
    justifyContent: 'center',
  },
  navButtonLeft: {
    position: 'absolute',
    left: 20,
    top: '55%',
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(0,0,0,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  decoBar: {
    position: 'absolute',
    bottom: 30,
    left: 30,
    width: 50,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
});