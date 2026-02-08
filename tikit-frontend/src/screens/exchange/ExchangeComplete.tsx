import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions, Platform, ImageBackground } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
  FadeIn,
  FadeOut,
  SlideInDown,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { getCategoryDesign } from '@/utils/cardDesign';
import type { MyCardSummary } from '@/types/mycard';
import { exchangeCompleteStyles as styles } from '@/styles/screens/exchange/exchangeComplete.styles';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ExchangeCompleteProps {
  card: MyCardSummary | null;
  onClose: () => void;
  onContinueExchange?: () => void;
}

// Wave Component
const WaveLayer = ({ index }: { index: number }) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);

  useEffect(() => {
    translateY.value = withDelay(
      index * 100,
      withTiming(-SCREEN_HEIGHT, {
        duration: 1500,
        easing: Easing.bezier(0.65, 0, 0.35, 1),
      })
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Generate gradient colors based on index for depth
  const opacity = 0.3 - index * 0.05;

  return (
    <Animated.View style={[styles.waveLayer, style, { zIndex: 60 - index }]}>
      <LinearGradient
        colors={[
          `rgba(139, 92, 246, ${opacity})`,
          `rgba(168, 85, 247, ${opacity - 0.1})`,
          'transparent'
        ]}
        start={{ x: 0.5, y: 1 }}
        end={{ x: 0.5, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
    </Animated.View>
  );
};

// Falling Confetti
const Confetti = ({ delay, x }: { delay: number; x: number }) => {
  const translateY = useSharedValue(-50);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withSequence(withTiming(1, { duration: 100 }), withTiming(1, { duration: 2000 }), withTiming(0, { duration: 500 })));
    translateY.value = withDelay(delay, withTiming(SCREEN_HEIGHT + 50, { duration: 3000 + Math.random() * 1000, easing: Easing.linear }));
    rotate.value = withRepeat(withTiming(360, { duration: 2000 + Math.random() * 2000 }), -1);
  }, []);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { translateX: x }, { rotate: `${rotate.value}deg` }],
    opacity: opacity.value,
  }));

  const color = useMemo(() => ['#8b5cf6', '#a78bfa', '#c084fc', '#e9d5ff'][Math.floor(Math.random() * 4)], []);

  return <Animated.View style={[styles.confetti, { backgroundColor: color }, style]} />;
};


export function ExchangeComplete({ card, onClose, onContinueExchange }: ExchangeCompleteProps) {
  const [showWave, setShowWave] = useState(true);

  // Animations
  const cardTranslateY = useSharedValue(SCREEN_HEIGHT);
  const cardRotateX = useSharedValue(-15);
  const contentOpacity = useSharedValue(0);

  useEffect(() => {
    // Haptic Feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Sequence
    // 1. Waves (Handled by component mount)
    // 2. Card Entrance
    cardTranslateY.value = withDelay(600, withSpring(0, { damping: 12, stiffness: 90 }));
    cardRotateX.value = withDelay(800, withTiming(0, { duration: 800 }));

    // 3. Content Fade In
    contentOpacity.value = withDelay(1000, withTiming(1, { duration: 500 }));

    // Cleanup waves after animation
    const timer = setTimeout(() => setShowWave(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!card) return null;

  // Safety check for cardType
  const validCardType = (card.cardType || 'default');
  const cardDesign = getCategoryDesign(validCardType);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: cardTranslateY.value },
      { perspective: 1000 },
      { rotateX: `${cardRotateX.value}deg` }
    ]
  }));

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: interpolate(contentOpacity.value, [0, 1], [20, 0]) }]
  }));

  // Random Confetti
  const confettiPieces = useMemo(() => Array.from({ length: 25 }).map((_, i) => ({
    key: i,
    x: (Math.random() - 0.5) * SCREEN_WIDTH,
    delay: 800 + Math.random() * 500
  })), []);

  return (
    <Modal visible={true} transparent animationType="none">
      <View style={styles.container}>
        <LinearGradient
          colors={['#0f172a', '#1e1b4b', '#0f172a']} // slate-900 / indigo-950
          style={StyleSheet.absoluteFill}
        />

        {/* Wave Effects */}
        {showWave && (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {[0, 1, 2, 3].map(i => <WaveLayer key={i} index={i} />)}
          </View>
        )}

        {/* Confetti Layer */}
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center' }]} pointerEvents="none">
          {confettiPieces.map(p => <Confetti key={p.key} delay={p.delay} x={p.x} />)}
        </View>

        {/* Main Content Area */}
        <View style={styles.safeArea}>

          {/* Success Header */}
          <Animated.View style={[styles.header, contentAnimatedStyle]}>
            <Text style={[styles.title, { letterSpacing: 0 }]}>명함 교환 완료!</Text>
            <Text style={styles.subtitle}>새로운 명함을 받았어요</Text>
          </Animated.View>

          {/* Card Preview */}
          <Animated.View style={[styles.cardWrapper, cardAnimatedStyle]}>
            {(card as any).profileImageUrl ? (
                <ImageBackground
                    source={{ uri: (card as any).profileImageUrl }}
                    style={[styles.card, { overflow: 'hidden', padding: 0 }]}
                    resizeMode="cover"
                >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)' }}>
                        <View style={{ flex: 1, padding: 24, justifyContent: 'space-between' }}>
                             {/* Category Badge */}
                            <View style={[styles.badge, { top: 24, right: 24 }]}>
                                <Ionicons name={getCategoryIconName(validCardType)} size={14} color="#4b5563" />
                                <Text style={styles.badgeText}>{validCardType.toUpperCase()}</Text>
                            </View>

                            {/* Profile / Content */}
                            <View style={{ marginBottom: 20 }}>
                                <View style={styles.profileIcon}>
                                <Ionicons name="person" size={40} color="white" />
                                </View>
                            </View>

                            <View style={{ flex: 1 }}>
                                <Text style={styles.name}>{card.nickname}</Text>
                                <View style={styles.companyRow}>
                                <Ionicons name="business" size={18} color="rgba(255,255,255,0.9)" />
                                <Text style={styles.company}>{card.organization}</Text>
                                </View>
                                <Text style={styles.position}>{card.position}</Text>
                            </View>

                            <View style={styles.divider} />

                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
                                <View style={styles.infoRow}>
                                <Ionicons name="mail" size={14} color="rgba(255,255,255,0.8)" />
                                <Text style={styles.infoText}>{card.cardEmail}</Text>
                                </View>
                                <View style={styles.infoRow}>
                                <Ionicons name="call" size={14} color="rgba(255,255,255,0.8)" />
                                <Text style={styles.infoText}>{card.personPhone}</Text>
                                </View>
                            </View>
                        </View>
                    </View>
                </ImageBackground>
            ) : (
                <LinearGradient
                colors={cardDesign.gradient}
                style={styles.card}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                {/* Category Badge */}
                <View style={styles.badge}>
                    <Ionicons name={getCategoryIconName(validCardType)} size={14} color="#4b5563" />
                    <Text style={styles.badgeText}>{validCardType.toUpperCase()}</Text>
                </View>

                {/* Profile / Content */}
                <View style={styles.cardHeader}>
                    <View style={styles.profileIcon}>
                    <Ionicons name="person" size={40} color="white" />
                    </View>
                </View>

                <View style={styles.cardBody}>
                    <Text style={styles.name}>{card.nickname}</Text>
                    <View style={styles.companyRow}>
                    <Ionicons name="business" size={18} color="rgba(255,255,255,0.9)" />
                    <Text style={styles.company}>{card.organization}</Text>
                    </View>
                    <Text style={styles.position}>{card.position}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.cardFooter}>
                    <View style={styles.infoRow}>
                    <Ionicons name="mail" size={14} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.infoText}>{card.cardEmail}</Text>
                    </View>
                    <View style={styles.infoRow}>
                    <Ionicons name="call" size={14} color="rgba(255,255,255,0.8)" />
                    <Text style={styles.infoText}>{card.personPhone}</Text>
                    </View>
                </View>
                </LinearGradient>
            )}
          </Animated.View>

          {/* Action Buttons */}
          <Animated.View style={[styles.actions, contentAnimatedStyle]}>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={onClose}
            >
              <LinearGradient
                colors={['#7c3aed', '#6d28d9']} // violet-600 -> violet-700
                style={styles.gradientButton}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={styles.primaryButtonText}>명함 보관함으로</Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={onContinueExchange || onClose}
            >
              <Text style={styles.secondaryButtonText}>계속 교환하기</Text>
            </TouchableOpacity>
          </Animated.View>

        </View>
      </View>
    </Modal>
  );
}

// Helper to map card types to icons
const getCategoryIconName = (type: string) => {
  switch (type.toLowerCase()) {
    case 'work': case 'company': return 'briefcase';
    case 'school': case 'education': return 'school';
    case 'club': return 'people';
    default: return 'id-card';
  }
}



