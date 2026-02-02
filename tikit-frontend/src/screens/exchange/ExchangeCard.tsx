import React, { useRef, useEffect } from 'react';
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
  const currentIndexRef = useRef(0); // 최신 값을 유지하기 위한 ref
  const position = useRef(new Animated.ValueXY()).current;

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 화살표 애니메이션
  const arrowY = useRef(new Animated.Value(0)).current;

  const currentCard = cards[currentIndex] || {};
  const displayName = currentCard.name || '홍길동';
  const displayCompany = currentCard.company || 'Smart Connect';
  const displayPosition = currentCard.position || '프로덕트 매니저';
  const displayTags = currentCard.tags?.length ? currentCard.tags : ['Developer', 'PM'];

  const getGradientColors = (designType?: string): string[] => {
    switch (designType) {
      case 'blue': return ['#6366F1', '#8B5CF6'];
      case 'green': return ['#10B981', '#3B82F6'];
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

  const gradientColors = getGradientColors(currentCard.designType);
  const primaryColor = gradientColors[0];
  const overlayColor = hexToRgba(primaryColor, 0.2);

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

  // 화살표 위아래 애니메이션
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(arrowY, {
          toValue: -10,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.timing(arrowY, {
          toValue: 0,
          duration: 600,
          useNativeDriver: true,
        })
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
          const targetIndex = direction > 0 ? currentIdx + 1 : currentIdx - 1;

          if (targetIndex >= 0 && targetIndex < cards.length) {
            animateCardTransition(targetIndex, direction);
          } else {
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }).start();
          }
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

  const handleNext = () => {
    const idx = currentIndexRef.current;
    if (idx < cards.length - 1) {
      animateCardTransition(idx + 1, 1);
    } else {
      Animated.spring(position, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: false,
      }).start();
    }
  };

  const handlePrev = () => {
    const idx = currentIndexRef.current;
    if (idx > 0) {
      animateCardTransition(idx - 1, -1);
    } else {
      Animated.spring(position, {
        toValue: { x: 0, y: 0 },
        useNativeDriver: false,
      }).start();
    }
  };

  return (
    <View style={styles.container}>
      {/* 안내 화살표 */}
      {!isReady && (
        <View style={styles.guideContainer}>
          <Animated.View style={{ transform: [{ translateY: arrowY }] }}>
            <Feather name="arrow-up" size={28} color={primaryColor} />
          </Animated.View>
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

            {/* 오른쪽 화살표 버튼 (동그라미) */}
            {currentIndex < cards.length - 1 && (
              <TouchableOpacity onPress={handleNext} style={[styles.navButtonRight, { backgroundColor: overlayColor }]}> 
                <Feather name="chevron-right" size={28} color={primaryColor} />
              </TouchableOpacity>
            )}
            
            {/* 왼쪽 화살표 (첫 장 아닐 때만) */}
            {currentIndex > 0 && (
              <TouchableOpacity onPress={handlePrev} style={[styles.navButtonLeft, { backgroundColor: overlayColor }]}> 
                <Feather name="chevron-left" size={28} color={primaryColor} />
              </TouchableOpacity>
            )}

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
    // 그림자 효과
    shadowColor: '#8B5CF6',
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
    overflow: 'hidden',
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
  shine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 120,
    zIndex: 20,
  },
});