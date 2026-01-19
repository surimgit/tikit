import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Vibration } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

// Haptics fallback to Vibration
let Haptics: any = null;
try {
  Haptics = require('expo-haptics');
} catch (e) {
  // expo-haptics not available
}

interface BumpSimulatorProps {
  isReady: boolean;
  onBump: () => void;
  onCancel: () => void;
}

export function BumpSimulator({ isReady, onBump, onCancel }: BumpSimulatorProps) {
  const [isShaking, setIsShaking] = useState(false);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const rotate = useSharedValue(0);

  const handleBump = () => {
    setIsShaking(true);
    
    // Trigger haptic feedback or vibration
    if (Haptics && Haptics.impactAsync) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    } else {
      Vibration.vibrate(100);
    }
    
    translateX.value = withSequence(
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(-10, { duration: 50 }),
      withTiming(10, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );
    
    translateY.value = withSequence(
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );

    rotate.value = withSequence(
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(-5, { duration: 50 }),
      withTiming(5, { duration: 50 }),
      withTiming(0, { duration: 50 })
    );

    setTimeout(() => {
      setIsShaking(false);
      onBump();
    }, 600);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  if (!isReady) return null;

  return (
    <Modal visible={isReady} transparent animationType="fade">
      <View style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>교환 대기 중</Text>
            <Text style={styles.subtitle}>상대방과 휴대폰을 가볍게 부딪혀주세요</Text>
          </View>

          <Animated.View style={[styles.phoneContainer, animatedStyle]}>
            <View style={styles.phone}>
              <Text style={styles.phoneIcon}>📱</Text>
              <View style={styles.phoneScreen}>
                <Text style={styles.screenText}>NFC</Text>
              </View>
            </View>
          </Animated.View>

          <TouchableOpacity
            style={styles.bumpButton}
            onPress={handleBump}
            disabled={isShaking}
          >
            <Text style={styles.bumpButtonIcon}>⚡</Text>
            <Text style={styles.bumpButtonText}>
              {isShaking ? '교환 중...' : 'Bump 시뮬레이션'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelButtonText}>✕ 취소</Text>
          </TouchableOpacity>

          <Text style={styles.hint}>
            * 실제 사용 시에는 두 휴대폰을{'\n'}
            가볍게 부딪혀서 명함을 교환합니다
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: '#1F2937',
    borderRadius: 24,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
    gap: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#9CA3AF',
    textAlign: 'center',
  },
  phoneContainer: {
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  phone: {
    width: 100,
    height: 180,
    backgroundColor: '#374151',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#4B5563',
  },
  phoneIcon: {
    fontSize: 40,
    position: 'absolute',
    top: 20,
  },
  phoneScreen: {
    width: 70,
    height: 120,
    backgroundColor: '#1F2937',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  screenText: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bumpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3B82F6',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
    marginBottom: 16,
  },
  bumpButtonIcon: {
    fontSize: 24,
  },
  bumpButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  cancelButton: {
    paddingVertical: 12,
  },
  cancelButtonText: {
    color: '#9CA3AF',
    fontSize: 16,
  },
  hint: {
    marginTop: 24,
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 18,
  },
});
