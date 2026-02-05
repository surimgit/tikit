import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  PanResponder,
  Animated,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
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
  const sharedTransform = position.getTranslateTransform();

  // 반짝이 효과 (react-native Animated 사용)
  const shineX = useRef(new Animated.Value(-CARD_WIDTH)).current;

  // 텍스트 pulse 애니메이션
  const pulseScale = useRef(new Animated.Value(1)).current;

  // 슬롯 반짝임 (명함 카드와 동일하게 적용)
  const slotOpacity = useRef(new Animated.Value(0.5)).current;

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

    const slotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(slotOpacity, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(slotOpacity, {
          toValue: 0.4,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    );

    shineLoop.start();
    pulseLoop.start();
    slotLoop.start();

    return () => {
      shineLoop.stop();
      pulseLoop.stop();
      slotLoop.stop();
    };
  }, [slotOpacity, shineX, pulseScale]);

  // ... (previous imports and setup)

  const currentCard = cards[currentIndex] || {};
  const displayData = {
    name: currentCard.nickname || currentCard.name || '명함을 만들어주세요',
    company: currentCard.organization || currentCard.company || '회사명',
    position: currentCard.position || '직책',
    email: currentCard.cardEmail || currentCard.email || '',
    phone: currentCard.personPhone || currentCard.phone || '',
  };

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
      {/* 은색 명함 슬롯 */}
      <Animated.View style={[styles.slotWrapper, { opacity: slotOpacity, transform: sharedTransform }]}> 
        <LinearGradient
          colors={['rgba(255,255,255,0.65)', 'rgba(255,255,255,0.1)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.slotPocket}
        >
          <View style={styles.slotLabelRow}>
            <Feather name="shield" size={20} color="#ffffff" style={{ marginRight: 6 }} />
            <Text style={styles.slotLabel}>ACCESS</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        key={`card-${currentIndex}`}
        {...panResponder.panHandlers}
        style={[styles.cardWrapper, { transform: sharedTransform }]}
      >
        <LinearGradient
          colors={['#E5E7EB', '#D1D5DB', '#9CA3AF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={styles.cardTexture}>
            <View style={styles.bgCircleTop} />
            <View style={styles.bgCircleBottom} />
            <View style={styles.watermark}>
              <Feather name="wifi" size={130} color="rgba(55,65,81,0.08)" />
            </View>
          </View>

          <View style={styles.logoBadge}>
            <Image
              source={require('../../assets/tikit_logo_card1.png')}
              style={styles.logoImage}
            />
            <View style={{ marginTop: 12, alignItems: 'flex-end' }}>
              <Text style={styles.logoTitle}>TIKIT</Text>
              <Text style={styles.logoSub}>Access Mode</Text>
            </View>
          </View>

          <View style={styles.body}>
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={styles.nameText}
            >
              {displayData.name}
            </Text>
            <View style={styles.metaRow}>
              {!!displayData.position && (
                <>
                  <Text style={styles.positionText}>{displayData.position}</Text>
                  <View style={styles.metaDivider} />
                </>
              )}
              <Text style={styles.companyText}>{displayData.company}</Text>
            </View>
          </View>

          <View style={styles.infoSection}>
            {displayData.phone ? (
              <View style={styles.infoRow}>
                <View style={styles.infoIconBox}>
                  <Feather name="phone" size={16} color="#111827" />
                </View>
                <Text style={styles.infoText}>{displayData.phone}</Text>
              </View>
            ) : null}
            {displayData.email ? (
              <View style={styles.infoRow}>
                <View style={styles.infoIconBox}>
                  <Feather name="mail" size={16} color="#111827" />
                </View>
                <Text style={styles.infoText}>{displayData.email}</Text>
              </View>
            ) : null}
            <View style={[styles.infoRow, styles.accessRow]}>
              <View style={styles.infoIconBox}>
                <Feather name="shield" size={16} color="#111827" />
              </View>
              <Text style={styles.infoText}>출입 권한 활성화됨</Text>
            </View>
          </View>

          <View style={styles.footerBar}>
            <Text style={styles.footerLabel}>DIGITAL ACCESS PASS</Text>
          </View>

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