import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  withRepeat,
  Easing,
  FadeIn,
  FadeOut
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AccessApprovedProps {
  onClose: () => void;
  themeColor?: string;
}

const Particle = ({ delay, x, y, color }: { delay: number; x: number; y: number; color: string }) => {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(0);
  const translateX = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withSequence(
      withTiming(1, { duration: 300 }),
      withTiming(0, { duration: 800 })
    ));
    translateY.value = withDelay(delay, withTiming(-100, { duration: 1200 }));
    translateX.value = withDelay(delay, withTiming(Math.random() * 60 - 30, { duration: 1200 }));
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value }
    ]
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: `${x}%`,
          top: `${y}%`,
          width: 4,
          height: 4,
          borderRadius: 2,
          backgroundColor: color,
        },
        style
      ]}
    />
  );
};

export function AccessApproved({ onClose, themeColor = '#8b5cf6' }: AccessApprovedProps) {
  useEffect(() => {
    // Trigger Haptic Feedback
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const timer = setTimeout(() => {
      onClose();
    }, 2200); // Close automatically after 2.2 seconds

    return () => clearTimeout(timer);
  }, [onClose]);

  // Animation values
  const iconScale = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.8);
  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(10);
  const subTextOpacity = useSharedValue(0);

  useEffect(() => {
    // Icon Animation
    iconScale.value = withSpring(1, { damping: 12, stiffness: 100 });

    // Glow Animation
    glowOpacity.value = withSequence(
      withTiming(0.6, { duration: 750, easing: Easing.out(Easing.ease) }),
      withTiming(0, { duration: 750, easing: Easing.out(Easing.ease) })
    );
    glowScale.value = withSequence(
      withTiming(1.5, { duration: 750, easing: Easing.out(Easing.ease) }),
      withTiming(1.5, { duration: 750 })
    );

    // Text Animations
    textOpacity.value = withDelay(300, withTiming(1, { duration: 500 }));
    textTranslateY.value = withDelay(300, withTiming(0, { duration: 500 }));
    subTextOpacity.value = withDelay(500, withTiming(1, { duration: 500 }));
  }, []);

  const iconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: iconScale.value }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  const subTextStyle = useAnimatedStyle(() => ({
    opacity: subTextOpacity.value,
  }));

  // Generate random particles
  const particles = Array.from({ length: 20 }).map((_, i) => ({
    id: i,
    delay: Math.random() * 300,
    x: 30 + Math.random() * 40,
    y: 30 + Math.random() * 40,
  }));

  return (
    <Animated.View entering={FadeIn} exiting={FadeOut} style={styles.container}>
      {/* Background Particles */}
      <View style={styles.particleContainer}>
        {particles.map((p) => (
          <Particle key={p.id} delay={p.delay} x={p.x} y={p.y} color={themeColor} />
        ))}
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Success Icon */}
        <Animated.View style={[styles.iconWrapper, iconStyle]}>
          {/* Glow Effect */}
          <Animated.View style={[styles.glow, glowStyle, { backgroundColor: `${themeColor}66` }]} />

          {/* Checkmark Circle */}
          <View style={[styles.circle, { backgroundColor: themeColor, shadowColor: themeColor }]}>
            <Feather name="check" size={56} color="white" />
          </View>
        </Animated.View>

        {/* Text */}
        <Animated.View style={[styles.textContainer, textStyle]}>
          <Text style={[styles.title, { letterSpacing: 2 }]}>ACCESS GRANTED</Text>
        </Animated.View>

        <Animated.View style={subTextStyle}>
          <Text style={styles.subtitle}>출입이 허용되었습니다</Text>
        </Animated.View>
      </View>

      {/* Bottom Loading Indicator */}
      <View style={styles.indicatorContainer}>
        {[0, 1, 2].map((i) => (
          <LoadingDot key={i} index={i} color={themeColor} />
        ))}
      </View>
    </Animated.View>
  );
}

// Small loading dot component
const LoadingDot = ({ index, color }: { index: number; color: string }) => {
  const opacity = useSharedValue(0.2);

  useEffect(() => {
    opacity.value = withDelay(
      index * 150,
      withRepeat(
        withSequence(
          withTiming(0.6, { duration: 600 }),
          withTiming(0.2, { duration: 600 })
        ),
        -1,
        true
      )
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return <Animated.View style={[styles.dot, style, { backgroundColor: color }]} />;
};

import { accessApprovedStyles as styles } from '@/styles/components/BusinessCard/accessApproved.styles';
