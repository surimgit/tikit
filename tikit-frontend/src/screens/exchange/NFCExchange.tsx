import React, { useEffect, useState, useRef, useMemo } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Platform, Dimensions, SafeAreaView, NativeModules } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import NfcManager, { NfcTech } from 'react-native-nfc-manager';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  withSequence,
  withDelay,
  Easing,
  FadeIn,
  FadeOut,
  ZoomIn,
  ZoomOut,
  runOnJS,
} from 'react-native-reanimated';

// Screen Dimensions
const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface NFCExchangeProps {
  visible: boolean;
  myToken: string;
  onPeerToken: (token: string) => Promise<void> | void;
  onCancel: () => void;
}

// Sparkle Component for floating animations
const Sparkle = ({ delay, color }: { delay: number; color: string }) => {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0);

  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(-80, { duration: 2000, easing: Easing.out(Easing.ease) })
      ),
      -1,
      false
    );
    opacity.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: 1000 }),
        withTiming(0, { duration: 1000 })
      ),
      -1,
      false
    );
    scale.value = withRepeat(
      withSequence(
        withTiming(0, { duration: 0 }),
        withTiming(1, { duration: 1000 }),
        withTiming(0, { duration: 1000 })
      ),
      -1,
      false
    );
  }, []); // Run once on mount

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
    opacity: opacity.value,
  }));

  // Helper for random positioning
  const randomX = useMemo(() => Math.random() * 60 - 30, []);
  const randomY = useMemo(() => Math.random() * 60 - 30, []);

  return (
    <Animated.View
      style={[
        { position: 'absolute', left: '50%', top: '50%', marginLeft: randomX, marginTop: randomY },
        animatedStyle,
      ]}
    >
      <Ionicons name="sparkles" size={16} color={color} />
    </Animated.View>
  );
};

// Ripple Component
const Ripple = ({ delay, color }: { delay: number; color: string }) => {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.4);

  useEffect(() => {
    scale.value = withDelay(
      delay,
      withRepeat(withTiming(2.5, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false)
    );
    opacity.value = withDelay(
      delay,
      withRepeat(withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }), -1, false)
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: color,
          zIndex: -1,
        },
        animatedStyle,
      ]}
    />
  );
};

export function NFCExchange({
  visible,
  myToken,
  onPeerToken,
  onCancel,
}: NFCExchangeProps) {
  // Logic State
  const [status, setStatus] = useState<'idle' | 'waiting' | 'reader' | 'hce' | 'done' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);

  // UI State (Mapped from userChoice)
  // null = Initial Selection, 'request' = Reader Mode, 'wait' = HCE Mode
  const [userChoice, setUserChoice] = useState<'request' | 'wait' | null>(null);
  const [dots, setDots] = useState('');

  const isActiveRef = useRef(false);
  const isProcessingRef = useRef(false);

  // Animations
  const phoneRotate = useSharedValue(0);
  const phoneScale = useSharedValue(1);
  const phoneTranslateX = useSharedValue(0);
  const phoneTranslateY = useSharedValue(0);

  // --- Logic Section (Retained) ---
  useEffect(() => {
    NfcManager.start().catch(() => { });
  }, []);

  useEffect(() => {
    if (visible) {
      isActiveRef.current = true;
      setError(null);
      setUserChoice(null); // Reset selection
      setStatus('idle');
    } else {
      stopSession();
    }
    return () => { stopSession(); };
  }, [visible]);

  useEffect(() => {
    if (userChoice) {
      const interval = setInterval(() => {
        setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
      }, 500);
      return () => clearInterval(interval);
    }
  }, [userChoice]);

  // Phone Animation Effect
  useEffect(() => {
    if (userChoice) {
      // Breathing / Pulse animation for Waiting state
      phoneScale.value = withRepeat(
        withSequence(withTiming(1.05, { duration: 1000 }), withTiming(1, { duration: 1000 })),
        -1,
        true
      );
      phoneRotate.value = withRepeat(
        withSequence(withTiming(2, { duration: 500 }), withTiming(-2, { duration: 500 })),
        -1,
        true
      );
      // Reset translation
      phoneTranslateX.value = withTiming(0);
      phoneTranslateY.value = withTiming(0);
    } else {
      // Idle state
      phoneScale.value = withTiming(1);
      phoneRotate.value = withTiming(0);
    }
  }, [userChoice]);

  const triggerShake = () => {
    // Shaking animation (Simulate Bump)
    const TIME = 50;
    const SHAKE_INTENSITY = 10;

    phoneTranslateX.value = withSequence(
      withTiming(-SHAKE_INTENSITY, { duration: TIME }),
      withTiming(SHAKE_INTENSITY, { duration: TIME }),
      withTiming(-SHAKE_INTENSITY, { duration: TIME }),
      withTiming(SHAKE_INTENSITY, { duration: TIME }),
      withTiming(0, { duration: TIME })
    );

    phoneTranslateY.value = withSequence(
      withTiming(-5, { duration: TIME }),
      withTiming(5, { duration: TIME }),
      withTiming(-5, { duration: TIME }),
      withTiming(5, { duration: TIME }),
      withTiming(0, { duration: TIME })
    );
  };

  const stopSession = async () => {
    isActiveRef.current = false;
    await NfcManager.cancelTechnologyRequest().catch(() => { });
    setStatus('idle');
    isProcessingRef.current = false;
  };

  const handleSelectRole = async (role: 'reader' | 'hce') => {
    if (!isActiveRef.current) return;

    // UI Update
    setUserChoice(role === 'reader' ? 'request' : 'wait');
    await stopSession(); // Clear previous
    isActiveRef.current = true; // Re-activate

    // Logic Update
    if (role === 'reader') {
      setStatus('reader');
      activateReaderMode();
    } else {
      setStatus('hce');
      // HCE Logic (Android only usually)
      if (Platform.OS === 'android') {
        try {
          // 실제 HCE 모듈 활성화 (토큰 설정)
          if (NativeModules.HceModule) {
            NativeModules.HceModule.setCardToken(myToken);
            console.log('[NFCExchange] HCE Token Set:', myToken);
          } else {
            console.warn('[NFCExchange] HceModule not found in NativeModules');
          }
        } catch (e) {
          console.error('[NFCExchange] Failed to set HCE token:', e);
        }
      }
    }
  };

  const AID_CARD = 'F001020304050602';

function toHex(arr: number[]) {
  return arr.map(b => b.toString(16).padStart(2, '0')).join(' ');
}

// HCE가 보내는 NDEF Text Record(D1 01 .. 54 ..)에서 text만 추출
function parseNdefTextRecord(bytes: number[]): string | null {
  if (bytes.length < 5) return null;

  const header = bytes[0];
  const typeLen = bytes[1];
  const payloadLen = bytes[2];
  const type = bytes[3];

  // short record + well-known + Text('T')
  if (header !== 0xD1 || typeLen !== 0x01 || type !== 0x54) return null;
  if (4 + payloadLen > bytes.length) return null;

  const payload = bytes.slice(4, 4 + payloadLen);
  const status = payload[0];
  const langLen = status & 0x3f;

  if (1 + langLen > payload.length) return null;

  const textBytes = payload.slice(1 + langLen);
  const text = String.fromCharCode(...textBytes)
    .replace(/\u0000/g, '')
    .trim();

  return text.length ? text : null;
}


  const activateReaderMode = async () => {
    let retryCount = 0;
    const MAX_RETRIES = 10;
    const MAX_WAIT_MS = 30000;
    const startAt = Date.now();

    while (isActiveRef.current && retryCount < MAX_RETRIES && Date.now() - startAt < MAX_WAIT_MS) {
      try {
        triggerShake(); // Visual feedback that we are "trying"
        await NfcManager.requestTechnology(NfcTech.IsoDep, {
          alertMessage: '휴대폰을 맞대세요',
        });

        // --- REAL LOGIC INSERT ---
        const aidBytes = AID_CARD.match(/.{2}/g)!.map(h => parseInt(h, 16));
        const selectCommand = [0x00, 0xA4, 0x04, 0x00, aidBytes.length, ...aidBytes, 0x00];

        const selectResponse = await NfcManager.isoDepHandler.transceive(selectCommand);
        console.log('[NFC] SELECT resp:', toHex(selectResponse));
        const selectSw = selectResponse.slice(-2);
        if (selectSw[0] !== 0x90 || selectSw[1] !== 0x00) {
          throw new Error(`SELECT failed SW=${toHex(selectSw)}`);
        }

        const getDataCommand = [0x00, 0xCA, 0x00, 0x00, 0x00];
        const dataResponse = await NfcManager.isoDepHandler.transceive(getDataCommand);
        console.log('[NFC] GET DATA resp:', toHex(dataResponse));

        if (dataResponse.length < 2) throw new Error('GET DATA resp too short');

        const statusBytes = dataResponse.slice(-2);
        if (statusBytes[0] !== 0x90 || statusBytes[1] !== 0x00) {
          throw new Error(`GET DATA failed SW=${toHex(statusBytes)}`);
        }

        const payload = dataResponse.slice(0, -2);

        // ✅ HCE는 NDEF Text Record로 보냄 → 텍스트만 꺼내기
        let peerToken = parseNdefTextRecord(payload);

        // fallback: 혹시 raw로 오는 경우 대비
        if (!peerToken) {
          peerToken = String.fromCharCode(...payload).replace(/\u0000/g, '').trim();
        }

        console.log('[NFC] peerToken:', peerToken);

        // ✅ 토큰 형식 검증 (userId:cardId)
        if (!/^\d+:\d+$/.test(peerToken)) {
          throw new Error(`Invalid peerToken format: "${peerToken}"`);
        }

        if (peerToken && !isProcessingRef.current) {
          isProcessingRef.current = true;
          try {
            await onPeerToken(peerToken);
            setStatus('done');
          } finally {
            await stopSession();            // ✅ NFC 세션 종료 (중복/레이스 방지)
            isProcessingRef.current = false; // ✅ 실패 시 재시도 가능
          }
          return;
        }
        // -------------------------

      } catch (e: any) {
        retryCount++;
        // 사용자가 취소했거나 타임아웃
        if (isActiveRef.current) {
          await NfcManager.cancelTechnologyRequest().catch(() => { });
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
    }

    if (isActiveRef.current) {
      setError('태그 읽기 실패: 다시 시도해주세요');
    }
  };

  // Animated Styles
  const phoneAnimatedStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: phoneScale.value },
      { rotate: `${phoneRotate.value}deg` },
      { translateX: phoneTranslateX.value },
      { translateY: phoneTranslateY.value },
    ],
  }));

  // Colors
  const themeColor = userChoice === 'request' ? '#8b5cf6' : userChoice === 'wait' ? '#a855f7' : '#6b7280';
  const themeLightColor = userChoice === 'request' ? '#a78bfa' : userChoice === 'wait' ? '#c084fc' : '#9ca3af';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.container}>
        <Animated.View entering={ZoomIn.duration(300)} style={styles.contentContainer}>

          {/* Header Section */}
          <View style={styles.header}>
            {!userChoice ? (
              <Animated.View entering={FadeIn.delay(200)} exiting={FadeOut}>
                <Text style={styles.title}>명함 교환하기</Text>
                <Text style={styles.subtitle}>어떤 역할로 참여하시나요?</Text>
              </Animated.View>
            ) : (
              <Animated.View entering={FadeIn.delay(200)}>
                <View style={styles.statusRow}>
                  <Feather
                    name={userChoice === 'request' ? 'user-plus' : 'clock'}
                    size={24}
                    color={themeLightColor}
                  />
                  <Text style={[styles.statusTitle, { color: themeLightColor }]}>
                    {userChoice === 'request' ? '교환 신청 대기중' : '교환 수락 대기중'}
                    {dots}
                  </Text>
                </View>
                <Text style={styles.subtitle}>
                  {userChoice === 'request'
                    ? '상대방이 수락하면 자동으로 교환됩니다'
                    : '신청자가 있으면 자동으로 교환됩니다'}
                </Text>
              </Animated.View>
            )}
          </View>

          {/* Animation Center */}
          <View style={styles.animationArea}>
            {userChoice && (
              <>
                <Ripple delay={0} color={themeColor} />
                <Ripple delay={700} color={themeColor} />
                <Ripple delay={1400} color={themeColor} />
                {[...Array(6)].map((_, i) => (
                  <Sparkle key={i} delay={i * 500} color={themeLightColor} />
                ))}
              </>
            )}

            <Animated.View style={[styles.phoneWrapper, phoneAnimatedStyle]}>
              <Ionicons
                name="phone-portrait-outline"
                size={96}
                color={userChoice ? themeColor : '#4b5563'}
              />
              {/* Optional Zap Icon Overlay for shaking */}
              {(status === 'reader' || status === 'waiting') && (
                <Animated.View style={{ position: 'absolute' }}>
                  {/* Can add Zap icon here if needed during shake */}
                </Animated.View>
              )}
            </Animated.View>
          </View>

          {/* Action Area */}
          <View style={styles.actionArea}>
            {!userChoice ? (
              <Animated.View entering={FadeIn.delay(300)} style={{ width: '100%', gap: 12 }}>
                <TouchableOpacity
                  style={styles.roleButton}
                  onPress={() => handleSelectRole('reader')}
                >
                  <LinearGradient
                    colors={['#7c3aed', '#6d28d9']}
                    style={styles.gradientButton}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    <Feather name="user-plus" size={20} color="white" />
                    <Text style={styles.buttonText}>교환 신청하기</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.roleButton}
                  onPress={() => handleSelectRole('hce')}
                >
                  <LinearGradient
                    colors={['#9333ea', '#7e22ce']}
                    style={styles.gradientButton}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  >
                    <Feather name="clock" size={20} color="white" />
                    <Text style={styles.buttonText}>교환 대기하기</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <Text style={styles.hintText}>
                  한 명은 <Text style={{ color: '#a78bfa', fontWeight: 'bold' }}>신청</Text>,
                  다른 한 명은 <Text style={{ color: '#c084fc', fontWeight: 'bold' }}>대기</Text>를 선택해주세요
                </Text>
              </Animated.View>
            ) : (
              <Animated.View entering={FadeIn.delay(300)} style={{ width: '100%', gap: 12 }}>
                <View style={[styles.infoBox, { borderColor: themeColor }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <Animated.View style={{ transform: [{ rotate: '45deg' }] }} >
                      <Feather name={userChoice === 'request' ? 'user-plus' : 'clock'} size={24} color={themeLightColor} />
                    </Animated.View>
                    <View style={{ flexDirection: 'row', gap: 4 }}>
                      {[0, 1, 2].map(i => <View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: themeLightColor, opacity: 0.6 }} />)}
                    </View>
                  </View>
                  <Text style={styles.infoBoxText}>
                    {userChoice === 'request'
                      ? '상대방이 교환 대기를 선택하면\n자동으로 매칭됩니다'
                      : '상대방이 교환 신청을 하면\n자동으로 매칭됩니다'}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={triggerShake}
                  style={[styles.roleButton, { backgroundColor: themeColor }]}
                >
                  <View style={styles.basicButton}>
                    <Ionicons name="flash" size={18} color="white" />
                    <Text style={styles.buttonText}>매칭 중...</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => setUserChoice(null)} style={{ padding: 10 }}>
                  <Text style={styles.subButtonText}>다시 선택하기</Text>
                </TouchableOpacity>

                {/* DEV ONLY: Simulation Button (Commented out for production, uncomment if NFC fails) */}
                {/* <TouchableOpacity
                  onPress={() => {
                    if (!isProcessingRef.current) {
                      isProcessingRef.current = true;
                      // Valid Format: "userId:cardId" (Mocking DIFFERENT User 999, Card 100)
                      onPeerToken('999:100');
                      setStatus('done');
                    }
                  }}
                  style={{ marginTop: 10, backgroundColor: '#374151', padding: 8, borderRadius: 8 }}
                >
                  <Text style={{ color: '#FCD34D', fontSize: 12, fontWeight: 'bold' }}>🧪 테스팅: 태그 시뮬레이션</Text>
                </TouchableOpacity> */}
              </Animated.View>
            )}

            <TouchableOpacity onPress={onCancel} style={{ marginTop: 8 }}>
              <Text style={styles.subButtonText}>닫기</Text>
            </TouchableOpacity>

            {error && (
              <Text style={styles.errorText}>⚠️ {error}</Text>
            )}
          </View>

        </Animated.View>


      </View>
    </Modal >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.95)', // bg-gray-900/95
    justifyContent: 'center',
    alignItems: 'center',
  },
  contentContainer: {
    width: Math.min(SCREEN_WIDTH - 40, 380),
    backgroundColor: '#1f2937', // bg-gray-900 (simulated lighter)
    borderRadius: 24,
    padding: 32,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.2)', // border-violet-500/20
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
    elevation: 10,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    height: 60,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#9ca3af', // text-gray-400
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 4,
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  animationArea: {
    height: 200,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  phoneWrapper: {
    zIndex: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionArea: {
    width: '100%',
    alignItems: 'center',
  },
  roleButton: {
    width: '100%',
    height: 56,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gradientButton: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  basicButton: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  hintText: {
    textAlign: 'center',
    fontSize: 12,
    color: '#6b7280',
    marginTop: 8,
  },
  subButtonText: {
    color: '#9ca3af',
    fontSize: 14,
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 10,
  },
  infoBox: {
    padding: 20,
    borderRadius: 16,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    borderWidth: 1,
    width: '100%',
    marginBottom: 12,
  },
  infoBoxText: {
    textAlign: 'center',
    color: '#d1d5db',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 12,
  }
});
