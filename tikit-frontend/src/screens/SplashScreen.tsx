import React, { useEffect, useRef } from 'react';
import { View, Text, Image, Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width, height } = Dimensions.get('window');

interface SplashScreenProps {
  onComplete: () => void;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  // 애니메이션 값들
  const backgroundScale = useRef(new Animated.Value(1)).current;
  const backgroundOpacity = useRef(new Animated.Value(0.3)).current;
  const logoScale = useRef(new Animated.Value(0.8)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textY = useRef(new Animated.Value(10)).current;
  const lineWidth = useRef(new Animated.Value(0)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 배경 숨쉬기 애니메이션 (무한 반복)
    Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(backgroundScale, {
            toValue: 1.2,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(backgroundOpacity, {
            toValue: 0.5,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
        Animated.parallel([
          Animated.timing(backgroundScale, {
            toValue: 1,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(backgroundOpacity, {
            toValue: 0.3,
            duration: 2000,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // 로고 등장
    Animated.parallel([
      Animated.timing(logoScale, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),
    ]).start();

    // 텍스트 등장 (0.5초 딜레이)
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(textY, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]).start();
    }, 500);

    // 밑줄 라인 (0.8초 딜레이)
    setTimeout(() => {
      Animated.timing(lineWidth, {
        toValue: 1,
        duration: 800,
        useNativeDriver: false,
      }).start();
    }, 800);

    // 태그라인 (1.2초 딜레이)
    setTimeout(() => {
      Animated.timing(taglineOpacity, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }).start();
    }, 1200);

    // 3초 후 완료
    const timer = setTimeout(() => {
      onComplete();
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={styles.container}>
      {/* 배경 오로라 효과 */}
      <Animated.View
        style={[
          styles.backgroundGlow,
          {
            transform: [{ scale: backgroundScale }],
            opacity: backgroundOpacity,
          },
        ]}
      >
        <LinearGradient
          colors={['rgba(30, 58, 138, 0.4)', 'rgba(88, 28, 135, 0.4)', 'rgba(30, 58, 138, 0.4)']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.gradientBackground}
        />
      </Animated.View>

      {/* 중앙 컨텐츠 */}
      <View style={styles.content}>
        {/* 로고 이미지 */}
        <Animated.View
          style={[
            styles.logoContainer,
            {
              transform: [{ scale: logoScale }],
              opacity: logoOpacity,
            },
          ]}
        >
          <Image
            source={require('../assets/logo.png')}
            style={styles.logoImage}
            resizeMode="contain"
          />
        </Animated.View>

        {/* 로고 텍스트 */}
        <Animated.View
          style={[
            styles.textContainer,
            {
              opacity: textOpacity,
              transform: [{ translateY: textY }],
            },
          ]}
        >
          <Text style={styles.logoText}>TIKIT</Text>
          
          {/* 밑줄 라인 */}
          <Animated.View
            style={[
              styles.lineContainer,
              {
                width: lineWidth.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          >
            <LinearGradient
              colors={['transparent', '#3B82F6', 'transparent']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.line}
            />
          </Animated.View>
        </Animated.View>

        {/* 태그라인 */}
        <Animated.View style={{ opacity: taglineOpacity }}>
          <Text style={styles.tagline}>스치면 인연, 탭하면 내 사람</Text>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712', // gray-950
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  backgroundGlow: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
  },
  gradientBackground: {
    width: '100%',
    height: '100%',
    borderRadius: 250,
    opacity: 0.8,
  },
  content: {
    zIndex: 10,
    alignItems: 'center',
  },
  logoContainer: {
    marginBottom: -100,
  },
  logoImage: {
    width: 480,
    height: 480,
  },
  textContainer: {
    alignItems: 'center',
  },
  logoText: {
    fontSize: 72,
    fontWeight: 'bold',
    color: '#FFFFFF',
    letterSpacing: 4,
    marginBottom: 12,
  },
  lineContainer: {
    height: 2,
    alignSelf: 'center',
  },
  line: {
    width: '100%',
    height: '100%',
  },
  tagline: {
    marginTop: 24,
    color: '#6B7280', // gray-500
    fontSize: 16,
    letterSpacing: 1.5,
    fontWeight: '300',
  },
});
