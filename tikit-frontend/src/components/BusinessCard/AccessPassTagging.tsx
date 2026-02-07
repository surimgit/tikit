import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { View, Text, TouchableOpacity, Modal, Dimensions, NativeModules, Platform } from 'react-native';
import { Ionicons, Feather } from '@expo/vector-icons';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withTiming,
    withRepeat,
    withSequence,
    withDelay,
    Easing,
    ZoomIn,
    FadeIn,
} from 'react-native-reanimated';
import { accessPassTaggingStyles as styles } from '@/styles/components/BusinessCard/accessPassTagging.styles';
import { getPassDetail } from '@/services/pass';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AccessPassTaggingProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void;
    themeColor?: string;
    passToken?: string | null;
    preparePassToken?: () => Promise<string | null | undefined>;
    clearPassToken?: () => Promise<void> | void;
}



// Sparkle Component (Cloned from NFCExchange)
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
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: translateY.value }, { scale: scale.value }],
        opacity: opacity.value,
    }));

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

// Ripple Component (Cloned from NFCExchange)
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
        backgroundColor: color, // Filled
    }));

    return <Animated.View style={[styles.ring, animatedStyle]} />;
};

export function AccessPassTagging({
    visible,
    onCancel,
    onSuccess,
    themeColor = '#10b981',
    passToken,
    preparePassToken,
    clearPassToken,
}: AccessPassTaggingProps) {
    const [dots, setDots] = useState('');
    const [isPreparing, setIsPreparing] = useState(false);
    const [prepError, setPrepError] = useState<string | null>(null);
    const [hasSetToken, setHasSetToken] = useState(false);

    // Animation values
    const phoneRotate = useSharedValue(0);
    const phoneScale = useSharedValue(1);

    
    useEffect(() => {
        if (visible) {
            const interval = setInterval(() => {
                setDots(prev => (prev.length >= 3 ? '' : prev + '.'));
            }, 500);

            // Breathing / Pulse animation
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

            return () => clearInterval(interval);
        }
    }, [visible]);

    useEffect(() => {
        let isActive = true;
        const prepare = async () => {
            if (!visible) return;
            setIsPreparing(true);
            setPrepError(null);
            try {
                let token: string | null | undefined = passToken ?? undefined;
                
                if (!token && preparePassToken) {
                    token = await preparePassToken();
                }
                if (token && Platform.OS === 'android') {
                    const hce = NativeModules.HceModule;
                    if (hce?.setPassToken) {
                        await hce.setPassToken(token);
                        if (isActive) {
                            setHasSetToken(true);
                        }
                    }
                }
            } catch (e) {
                console.warn('[AccessPassTagging] prepare pass token failed', e);
                if (isActive) {
                    setPrepError('Failed to prepare access pass. Please try again.');
                }
            } finally {
                if (isActive) {
                    setIsPreparing(false);
                }
            }
        };
        prepare();
        return () => {
            isActive = false;
        };
    }, [visible, passToken, preparePassToken]);

    const clearToken = useCallback(async () => {
        if (clearPassToken) {
            await clearPassToken();
            return;
        }
        if (hasSetToken && Platform.OS === 'android') {
            const hce = NativeModules.HceModule;
            if (hce?.setPassToken) {
                await hce.setPassToken('');
            }
        }
    }, [clearPassToken, hasSetToken]);

    const handleSuccess = useCallback(async () => {
            await clearToken();
            onSuccess();
        }, [clearToken, onSuccess]);

        const handleCancel = useCallback(async () => {
    await clearToken();
    onCancel();
    }, [clearToken, onCancel]);

    useEffect(() => {
    if (!visible) {
        // 모달이 내려간 순간에도 안전하게 한번 더 클리어
        clearToken();
        setHasSetToken(false);
    }
    }, [visible, clearToken]);


    const phoneAnimatedStyle = useAnimatedStyle(() => ({
        transform: [
            { scale: phoneScale.value },
            { rotate: `${phoneRotate.value}deg` },
        ],
    }));



    if (!visible) return null;

    // Use a lighter/matching color for accents/sparkles
    // You might want to calculate this dynamically or just use transparency
    // For simplicity, using themeColor directly or white for contrast
    const themeLightColor = '#ffffff';

    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
            <View style={styles.overlay}>
                <Animated.View entering={ZoomIn.duration(300)} style={[styles.modalContainer, { borderColor: `${themeColor}40` }]}>

                    {/* Header Section */}
                    <View style={styles.header}>
                        <Animated.View entering={FadeIn.delay(200)}>
                            <View style={styles.statusRow}>
                                <Ionicons
                                    name="scan"
                                    size={24}
                                    color={themeLightColor}
                                />
                                <Text style={[styles.statusTitle, { color: themeLightColor }]}>
                                    {isPreparing ? 'Preparing access pass' : 'Tagging in progress'}
                                    {dots}
                                </Text>
                            </View>
                            <Text style={styles.subtitle}>
                                {isPreparing
                                    ? 'Please wait while we prepare your pass.'
                                    : 'Hold your device near the reader.'}
                            </Text>
                        </Animated.View>
                    </View>

                    {/* Animation Center */}
                    <View style={styles.animationArea}>
                        <Ripple delay={0} color={themeColor} />
                        <Ripple delay={700} color={themeColor} />
                        <Ripple delay={1400} color={themeColor} />
                        {[...Array(6)].map((_, i) => (
                            <Sparkle key={i} delay={i * 500} color={themeColor} />
                        ))}

                        <Animated.View style={[styles.phoneWrapper, phoneAnimatedStyle]}>
                            <Ionicons
                                name="phone-portrait-outline"
                                size={96}
                                color={themeColor}
                            />
                        </Animated.View>
                    </View>

                    {/* Action Area */}
                    <View style={styles.actionArea}>
                        <Animated.View entering={FadeIn.delay(300)} style={{ width: '100%', gap: 12 }}>
                            {/* Info Box */}
                            <View style={[styles.infoBox, { borderColor: themeColor, backgroundColor: `${themeColor}1A` }]}>
                                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                                    <Animated.View style={{ transform: [{ rotate: '45deg' }] }} >
                                        <Ionicons name="radio-outline" size={24} color={themeColor} />
                                    </Animated.View>
                                    <View style={{ flexDirection: 'row', gap: 4 }}>
                                        {[0, 1, 2].map(i => <View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: themeColor, opacity: 0.6 }} />)}
                                    </View>
                                </View>
                                <Text style={styles.infoBoxText}>
                                    실제 앱에서는 NFC 센서가{'\n'}자동으로 감지합니다
                                </Text>
                            </View>

                            {/* Simulation Button (Styled like "Matching...") */}
                            <TouchableOpacity
                                onPress={handleSuccess}
                                disabled={isPreparing || !!prepError}
                                style={[
                                    styles.roleButton,
                                    { backgroundColor: themeColor, opacity: isPreparing || !!prepError ? 0.6 : 1 }
                                ]}
                            >
                                <View style={styles.basicButton}>
                                    <Ionicons name="flash" size={18} color="white" />
                                    <Text style={styles.buttonText}>
                                        {isPreparing ? 'Preparing...' : 'Simulate Tagging'}
                                    </Text>
                                </View>
                            </TouchableOpacity>

                            {/* Cancel Button */}
                            <TouchableOpacity onPress={onCancel} style={{ marginTop: 8 }}>
                                <Text style={styles.subButtonText}>닫기</Text>
                            </TouchableOpacity>

                            {prepError && (
                                <Text style={[styles.subButtonText, { color: '#EF4444' }]}>{prepError}</Text>
                            )}
                        </Animated.View>
                    </View>

                </Animated.View>
            </View>
        </Modal>
    );
}

