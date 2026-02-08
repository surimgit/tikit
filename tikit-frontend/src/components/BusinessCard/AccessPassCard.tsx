import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  PanResponder,
  Animated,
  Image,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { accessPassCardStyles as styles, CARD_WIDTH } from '@/styles/components/BusinessCard/accessPassCard.styles';
import { PassDetailResponse } from '@/types/pass';

interface AccessPassCardProps {
  cards: any[];
  passes?: Partial<PassDetailResponse>[];
  onCreateCard?: () => void;
  onSwipeUp: () => void;
  isReady: boolean;
  onCardClick?: (index: number) => void;
  onCardChange?: (index: number) => void;
}

const clamp = (value: number, min: number, max: number) => {
  return Math.min(Math.max(value, min), max);
};

export function AccessPassCard({
  cards,
  passes,
  onCreateCard,
  onSwipeUp,
  isReady,
  onCardClick,
  onCardChange
}: AccessPassCardProps) {
  const cardCount = Array.isArray(cards) ? cards.length : 0;
  const passCount = Array.isArray(passes) ? passes.length : 0;
  const totalCount = passCount > 0 ? passCount : cardCount;
  const [currentIndex, setCurrentIndex] = useState(0);
  const currentIndexRef = useRef(0);
  const position = useRef(new Animated.ValueXY()).current;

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
          useNativeDriver: false,
        }),
        Animated.timing(slotOpacity, {
          toValue: 0.4,
          duration: 1200,
          useNativeDriver: false,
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

  if (!cards || cards.length === 0) {
    return (
      <View style={[styles.container, { flex: 1, justifyContent: 'center', marginTop: 0, paddingBottom: 60 }]}>
        <View style={[styles.cardWrapper, { justifyContent: 'center', alignItems: 'center' }]}>
          <LinearGradient
            colors={['#2F343F', '#1F232B', '#15171D']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.card}
          >
            <View style={{ alignItems: 'center', justifyContent: 'center', flex: 1 }}>
              <TouchableOpacity
                onPress={onCreateCard}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 30,
                  backgroundColor: 'rgba(255,255,255,0.15)',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 24,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.25)'
                }}
              >
                <Feather name="plus" size={48} color="#fff" />
              </TouchableOpacity>
              <Text style={{ color: '#fff', fontSize: 22, fontWeight: '700', letterSpacing: -0.5 }}>
                명함을 만들어주세요
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, marginTop: 8, fontWeight: '500' }}>
                아이콘을 눌러 명함 생성
              </Text>
            </View>
          </LinearGradient>
        </View>
      </View>
    );
  }

  const currentCard = cards[currentIndex] || {};
  const currentPass = passes?.[currentIndex];
  const displayData = {
    name: currentCard.nickname || currentCard.name || '명함을 만들어주세요',
    company: currentCard.organization || currentCard.company || '회사명',
    position: currentCard.position || '직책',
    email: currentCard.cardEmail || currentCard.email || '',
    phone: currentCard.personPhone || currentCard.phone || '',
    passId: (currentPass as any)?.passId ?? (currentPass as any)?.id,
    status: currentPass?.status,
    startAt: currentPass?.startAt,
    endAt: currentPass?.endAt,
    groupId: currentPass?.groupId,
    cardId: currentPass?.cardId,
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
          if (onCardClick && cardCount > 0) {
            onCardClick(currentIndexRef.current);
          }
          return;
        }

        const isHorizontalSwipe = Math.abs(gesture.dx) > Math.abs(gesture.dy);

        if (isHorizontalSwipe && Math.abs(gesture.dx) > 50) {
          if (totalCount === 0) {
            Animated.spring(position, {
              toValue: { x: 0, y: 0 },
              useNativeDriver: false,
            }).start();
            return;
          }
          const currentIdx = currentIndexRef.current;
          const direction = gesture.dx > 0 ? 1 : -1;
          let targetIndex = direction > 0 ? currentIdx + 1 : currentIdx - 1;

          // 순환 로직
          if (targetIndex >= totalCount) {
            targetIndex = 0;
          } else if (targetIndex < 0) {
            targetIndex = totalCount - 1;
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
      <Animated.View style={[styles.slotWrapper, { opacity: slotOpacity }]}> 
        <LinearGradient
          colors={['rgba(110,117,134,0.85)', 'rgba(56,60,73,0.3)']}
          start={{ x: 0.5, y: 0 }}
          end={{ x: 0.5, y: 1 }}
          style={styles.slotPocket}
        >
          <View style={styles.slotLabelRow}>
            <Feather name="shield" size={20} color="#ffffff" style={{ marginBottom: 6 }} />
            <Text style={styles.slotLabel}>ACCESS</Text>
          </View>
        </LinearGradient>
      </Animated.View>

      <Animated.View
        key={`card-${currentIndex}`}
        {...panResponder.panHandlers}
        style={[styles.cardWrapper, { transform: position.getTranslateTransform() }]}
      >
        <LinearGradient
          colors={['#2F343F', '#1F232B', '#15171D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          <View style={{ position: 'absolute', top: 52, right: 172, opacity: 0.3 }}>
            <Image
              source={require('../../assets/tikit_logo_card1.png')}
              style={{ width: 200, height: 200, resizeMode: 'contain' }}
            />
          </View>

          <View style={{ position: 'absolute', top: 100, right: 32, alignItems: 'flex-end', opacity: 0.9 }}>
            <Text style={{
              color: '#fff',
              fontSize: 32,
              fontWeight: '900',
              letterSpacing: 3,
            }}>TIKIT</Text>
            <Text style={{
              color: 'rgba(255,255,255,0.75)',
              fontSize: 13,
              fontWeight: '600',
              letterSpacing: 2,
              marginTop: 2,
            }}>Access Mode</Text>
          </View>

          <View style={{ flex: 1, justifyContent: 'flex-end', paddingBottom: 24 }}>
            <Text
              adjustsFontSizeToFit
              numberOfLines={1}
              style={{
                color: '#fff',
                fontSize: 52,
                fontWeight: '800',
                marginBottom: 16,
                letterSpacing: -1.5,
              }}
            >
              {displayData.name}
            </Text>

            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16 }}>
              {!!displayData.position && (
                <>
                  <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.95)', fontWeight: '600', marginRight: 10 }}>
                    {displayData.position}
                  </Text>
                  <View style={{ width: 1.5, height: 16, backgroundColor: 'rgba(255,255,255,0.5)', marginRight: 10 }} />
                </>
              )}
              <Text style={{ fontSize: 20, color: 'rgba(255,255,255,0.8)', fontWeight: '600' }}>
                {displayData.company}
              </Text>
            </View>

            {currentPass && (
              <View style={{ marginBottom: 8 }}>
                <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.85)', fontWeight: '600' }}>
                  PASS {displayData.passId ?? '-'}
                </Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                  Status: {displayData.status ?? '-'}
                </Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                  Valid: {displayData.startAt ?? '-'} ~ {displayData.endAt ?? '-'}
                </Text>
                <Text style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>
                  Group: {displayData.groupId ?? '-'} · Card: {displayData.cardId ?? '-'}
                </Text>
              </View>
            )}

            <View style={{
              marginTop: 24,
              paddingTop: 24,
              borderTopWidth: 1,
              borderTopColor: 'rgba(255,255,255,0.15)'
            }}>
              {displayData.phone ? (
                <View style={styles.infoRow}>
                  <View style={styles.infoIconBox}>
                    <Feather name="smartphone" size={16} color="#111827" />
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
            </View>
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
