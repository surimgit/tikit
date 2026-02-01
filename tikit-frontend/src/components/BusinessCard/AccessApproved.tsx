import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

interface AccessApprovedProps {
  onClose: () => void;
}

// Particle Component for the background effect
const Particle = ({ delay, x, y }: { delay: number; x: number; y: number }) => {
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(
      delay,
      withSequence(
        withTiming(0.4, { duration: 750 }),
        withTiming(0, { duration: 750 })
      )
    );
    scale.value = withDelay(
      delay,
      withSequence(
        withTiming(1, { duration: 750 }),
        withTiming(0.8, { duration: 750 })
      )
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
    left: `${x}%`,
    top: `${y}%`,
  }));

  return <Animated.View style={[styles.particle, style]} />;
};

export function AccessApproved({ onClose }: AccessApprovedProps) {
  useEffect(() => {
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
          <Particle key={p.id} delay={p.delay} x={p.x} y={p.y} />
        ))}
      </View>

      {/* Main Content */}
      <View style={styles.content}>
        {/* Success Icon */}
        <Animated.View style={[styles.iconWrapper, iconStyle]}>
          {/* Glow Effect */}
          <Animated.View style={[styles.glow, glowStyle]} />
          
          {/* Checkmark Circle */}
          <View style={styles.circle}>
            <Feather name="check" size={64} color="white" />
          </View>
        </Animated.View>

        {/* Text */}
        <Animated.View style={[styles.textContainer, textStyle]}>
          <Text style={styles.title}>출입 인증 성공</Text>
        </Animated.View>
        
        <Animated.View style={subTextStyle}>
           <Text style={styles.subtitle}>출입이 허용되었습니다</Text>
        </Animated.View>
      </View>

      {/* Bottom Loading Indicator */}
      <View style={styles.indicatorContainer}>
        {[0, 1, 2].map((i) => (
          <LoadingDot key={i} index={i} />
        ))}
      </View>
    </Animated.View>
  );
}

// Small loading dot component
const LoadingDot = ({ index }: { index: number }) => {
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

  return <Animated.View style={[styles.dot, style]} />;
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#030712', // gray-950
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
  },
  particleContainer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  particle: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D1D5DB', // 출입증 은색
  },
  content: {
    alignItems: 'center',
    paddingHorizontal: 32,
    zIndex: 10,
  },
  iconWrapper: {
    marginBottom: 48,
    alignItems: 'center',
    justifyContent: 'center',
    width: 112,
    height: 112,
  },
  glow: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    backgroundColor: '#9CA3AF', // 출입증 은색
    borderRadius: 9999,
  },
  circle: {
    width: 112,
    height: 112,
    backgroundColor: '#9CA3AF', // 출입증 은색
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32, // Adjusted for mobile (web 5xl is too big)
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#9ca3af', // gray-400
    fontWeight: '500',
    textAlign: 'center',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 80,
    flexDirection: 'row',
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#4b5563', // gray-600
    marginHorizontal: 3,
  },
});
