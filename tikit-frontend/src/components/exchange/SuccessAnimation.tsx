import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { successAnimationStyles as styles } from '@/styles/components/ui/successAnimation.styles';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';

interface SuccessAnimationProps {
  onComplete: () => void;
}

export function SuccessAnimation({ onComplete }: SuccessAnimationProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const glowOpacity = useSharedValue(0);
  const glowScale = useSharedValue(0.8);

  useEffect(() => {
    // 체크 아이콘 애니메이션
    scale.value = withSequence(
      withTiming(1.2, { duration: 300 }),
      withTiming(1, { duration: 200 })
    );
    opacity.value = withTiming(1, { duration: 300 });

    // 글로우 효과
    glowOpacity.value = withSequence(
      withTiming(0.6, { duration: 400 }),
      withTiming(0, { duration: 600 })
    );
    glowScale.value = withSequence(
      withTiming(1.5, { duration: 400 }),
      withTiming(1.8, { duration: 600 })
    );

    const timer = setTimeout(() => {
      onComplete();
    }, 2200);

    return () => clearTimeout(timer);
  }, [onComplete]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: glowOpacity.value,
    transform: [{ scale: glowScale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* 체크 아이콘과 글로우 */}
        <Animated.View style={[styles.iconWrapper, animatedStyle]}>
          {/* 글로우 효과 */}
          <Animated.View style={[styles.glow, glowStyle]} />

          {/* 체크 원형 배경 */}
          <View style={styles.circle}>
            <Feather name="check" size={64} color="white" />
          </View>
        </Animated.View>

        {/* 텍스트 */}
        <Animated.View style={animatedStyle}>
          <Text style={styles.title}>매칭 성공</Text>
          <Text style={styles.subtitle}>명함이 교환되었어요</Text>
        </Animated.View>

        {/* 페이지 인디케이터 (점 3개) */}
        <View style={styles.indicators}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.dot, i === 1 && styles.activeDot]}
            />
          ))}
        </View>
      </View>
    </View>
  );
}
