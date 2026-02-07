import React, { useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, Modal } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  withRepeat,
  withSequence,
  Easing,
  ZoomIn,
  FadeOut
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface SuccessAnimationProps {
  onComplete: () => void;
}

const Particle = ({ delay }: { delay: number }) => {
  const x = useMemo(() => (Math.random() - 0.5) * SCREEN_WIDTH * 1.5, []);
  const y = useMemo(() => (Math.random() - 0.5) * SCREEN_HEIGHT * 1.2, []);
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x }, { translateY: y }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  useEffect(() => {
    scale.value = withDelay(delay, withTiming(1, { duration: 500 }));
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 100 }),
        withTiming(0, { duration: 800 })
      )
    );
  }, []);

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: Math.random() * 6 + 4,
          height: Math.random() * 6 + 4,
          borderRadius: 999,
          backgroundColor: Math.random() > 0.5 ? '#a78bfa' : '#c084fc', // Violet tones
        },
        animatedStyle,
      ]}
    />
  );
};

export function SuccessAnimation({ onComplete }: SuccessAnimationProps) {
  // Shared Values for Animation
  const scale = useSharedValue(0);
  const glowScale = useSharedValue(0.5);
  const glowOpacity = useSharedValue(0);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);

  useEffect(() => {
    // Haptic Feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Core Icon Animation
    scale.value = withSpring(1, { damping: 12, stiffness: 200 });

    // Glow Pulse
    glowOpacity.value = withSequence(withTiming(0.6, { duration: 500 }), withTiming(0, { duration: 1000 }));
    glowScale.value = withTiming(2.5, { duration: 1500, easing: Easing.out(Easing.ease) });

    // Text Entrance
    textOpacity.value = withDelay(300, withTiming(1, { duration: 500 }));
    textTranslateY.value = withDelay(300, withTiming(0, { duration: 500 }));

    const timer = setTimeout(() => {
      onComplete();
    }, 2200);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  // Generate Particles
  const particles = useMemo(() => Array.from({ length: 30 }).map((_, i) => ({
    key: i,
    delay: Math.random() * 300,
  })), []);

  return (
    <Modal transparent visible animationType="fade">
        <Animated.View exiting={FadeOut} style={styles.container}>
        {/* Background Particles layer */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
            {particles.map(p => <Particle key={p.key} delay={p.delay} />)}
        </View>

        <View style={styles.content}>
            {/* Icon Wrapper */}
            <Animated.View style={[styles.iconWrapper, iconStyle]}>
            {/* Glow Effect */}
            <Animated.View style={[styles.glow, glowStyle]} />

            {/* Circle & Icon */}
            <View style={styles.circle}>
                <Feather name="check" size={64} color="white" />
            </View>
            </Animated.View>

            {/* Text Content */}
            <Animated.View style={textStyle}>
            <Text style={[styles.title, { letterSpacing: 0 }]}>Exchange Completed</Text>
            <Text style={styles.subtitle}>명함 교환이 완료되었습니다</Text>
            </Animated.View>
        </View>

        {/* Bottom Dots Indicator */}
        <View style={styles.indicatorContainer}>
            {[0, 1, 2].map((i) => (
            <LoadingDot key={i} index={i} />
            ))}
        </View>
        </Animated.View>
    </Modal>
  );
}

const LoadingDot = ({ index }: { index: number }) => {
  const opacity = useSharedValue(0.2);

  useEffect(() => {
    opacity.value = withRepeat(
      withSequence(
        withDelay(index * 150, withTiming(0.8, { duration: 400 })),
        withTiming(0.2, { duration: 400 })
      ),
      -1,
      true
    );
  }, []);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View style={[styles.dot, style]} />;
};

import { successAnimationStyles as styles } from '@/styles/components/exchange/successAnimation.styles';
