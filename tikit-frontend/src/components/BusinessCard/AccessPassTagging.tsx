import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, StyleSheet, Dimensions } from 'react-native';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    withRepeat,
    withTiming,
    withDelay,
    withSequence,
    Easing,
    ZoomIn,
    FadeIn
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface AccessPassTaggingProps {
    visible: boolean;
    onCancel: () => void;
    onSuccess: () => void;
    themeColor?: string;
}

const PulsingRing = ({ delay, color }: { delay: number; color: string }) => {
    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.5);

    useEffect(() => {
        scale.value = withDelay(delay, withRepeat(
            withTiming(1.3, { duration: 2000, easing: Easing.out(Easing.ease) }),
            -1,
            false // no reverse, just restart
        ));
        opacity.value = withDelay(delay, withRepeat(
            withSequence(
                withTiming(0, { duration: 2000, easing: Easing.out(Easing.ease) }),
                withTiming(0.5, { duration: 0 }) // reset
            ),
            -1,
            false
        ));
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
        borderColor: color,
    }));

    return <Animated.View style={[styles.ring, style]} />;
};

export function AccessPassTagging({ visible, onCancel, onSuccess, themeColor = '#10b981' }: AccessPassTaggingProps) {
    if (!visible) return null;

    return (
        <Modal visible={visible} transparent animationType="fade">
            <View style={styles.overlay}>
                {/* Modal Container */}
                <Animated.View entering={ZoomIn.duration(300)} style={styles.modalContainer}>

                    {/* Title */}
                    <Text style={styles.title}>단말기 태깅 중</Text>

                    {/* Subtitle */}
                    <Text style={styles.subtitle}>휴대폰 뒷면을 단말기에 가까이 대주세요</Text>

                    {/* Center Visual */}
                    <View style={styles.visualContainer}>
                        <View style={styles.relativeCircle}>
                            <PulsingRing delay={0} color={themeColor} />
                            <PulsingRing delay={1000} color={themeColor} />

                            {/* Main Circle with Icon */}
                            <View style={[styles.mainCircle, { borderColor: themeColor, backgroundColor: `${themeColor}33` }]}>
                                <Ionicons name="radio-outline" size={64} color={themeColor} />
                            </View>
                        </View>
                    </View>

                    {/* Primary Button */}
                    <TouchableOpacity
                        style={[styles.primaryButton, { backgroundColor: themeColor }]}
                        onPress={onSuccess}
                    >
                        <Text style={styles.primaryButtonText}>태깅 시뮬레이션</Text>
                    </TouchableOpacity>

                    {/* Footer Note */}
                    <Text style={styles.footerNote}>
                        실제 앱에서는 NFC 센서가 자동으로 감지합니다
                    </Text>

                    {/* Cancel Button */}
                    <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                        <Text style={styles.cancelButtonText}>취소</Text>
                    </TouchableOpacity>

                </Animated.View>
            </View>
        </Modal>
    );
}

import { accessPassTaggingStyles as styles } from '@/styles/components/BusinessCard/accessPassTagging.styles';

