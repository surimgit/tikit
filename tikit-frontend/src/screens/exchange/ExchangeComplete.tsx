import React, { useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions, ScrollView } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSpring,
  interpolate,
  Easing,
  withRepeat,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { getCategoryDesign } from '@/utils/cardDesign';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ExchangeCompleteProps {
  card: BusinessCard | null;
  onClose: () => void;
  onContinueExchange?: () => void;
}

const ConfettiPiece = ({ delay }: { delay: number }) => {
  const x = useMemo(() => Math.random() * SCREEN_WIDTH, []);
  const y = useSharedValue(-100);
  const rotate = useSharedValue(Math.random() * 360);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 100 }));
    y.value = withDelay(delay, withTiming(SCREEN_HEIGHT + 100, { duration: 3000 + Math.random() * 2000, easing: Easing.linear }));
    rotate.value = withRepeat(withTiming(rotate.value + Math.random() * 720, { duration: 4000 }), -1);
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x }, { translateY: y.value }, { rotate: `${rotate.value}deg` }],
    opacity: opacity.value,
  }));
  
  const color = useMemo(() => ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b'][Math.floor(Math.random() * 4)], []);

  return <Animated.View style={[styles.confetti, { backgroundColor: color }, animatedStyle]} />;
};


export function ExchangeComplete({ card, onClose, onContinueExchange }: ExchangeCompleteProps) {
  const partyPopperAnim = useSharedValue(0);
  const messageAnim = useSharedValue(0);
  const cardAnim = useSharedValue(0);
  const buttonsAnim = useSharedValue(0);

  useEffect(() => {
    partyPopperAnim.value = withDelay(400, withSpring(1, { damping: 12, stiffness: 200 }));
    messageAnim.value = withDelay(300, withTiming(1, { duration: 300 }));
    cardAnim.value = withDelay(600, withSpring(1, { damping: 20, stiffness: 100 }));
    buttonsAnim.value = withDelay(1200, withTiming(1, { duration: 400 }));
  }, []);

  if (!card) return null;
  const cardDesign = getCategoryDesign(card.designType || 'default');
  const CategoryIcon = cardDesign.icon;

  const partyPopperStyle = useAnimatedStyle(() => ({
    opacity: partyPopperAnim.value,
    transform: [
      { scale: partyPopperAnim.value },
      { rotate: `${interpolate(partyPopperAnim.value, [0, 1], [-180, 0])}deg` }
    ],
  }));

  const messageStyle = useAnimatedStyle(() => ({
    opacity: messageAnim.value,
    transform: [{ translateY: interpolate(messageAnim.value, [0, 1], [-20, 0]) }],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(cardAnim.value, [0, 1], [-SCREEN_HEIGHT, 0]) }],
  }));

  const buttonsStyle = useAnimatedStyle(() => ({
    opacity: buttonsAnim.value,
    transform: [{ translateY: interpolate(buttonsAnim.value, [0, 1], [20, 0]) }],
  }));

  return (
    <Modal visible={true} transparent={true} animationType="fade">
      <LinearGradient colors={['#111827', '#1F2937']} style={styles.container}>
        {[...Array(20)].map((_, i) => <ConfettiPiece key={i} delay={Math.random() * 500} />)}

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Animated.View style={[styles.messageContainer, messageStyle]}>
            <Animated.View style={partyPopperStyle}>
              <Ionicons name="gift" size={64} color="#A78BFA" />
            </Animated.View>
            <Text style={styles.title}>명함 교환 완료!</Text>
            <Text style={styles.subtitle}>새로운 명함을 받았어요</Text>
          </Animated.View>

          <Animated.View style={[styles.cardContainer, cardStyle]}>
            <LinearGradient colors={cardDesign.gradient} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.profilePhoto}>
                  <Ionicons name="person-circle-outline" size={70} color="white" />
                </View>
                <View style={styles.categoryBadge}>
                  <Ionicons name={CategoryIcon as any} size={14} color="white" />
                  <Text style={styles.categoryText}>{card.category}</Text>
                </View>
              </View>
              <View style={styles.cardContent}>
                <Text style={styles.name}>{card.name}</Text>
                <View style={styles.infoRow}>
                  <Ionicons name="business-outline" size={20} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.company}>{card.company}</Text>
                </View>
                <Text style={styles.position}>{card.position}</Text>
              </View>
              <View style={styles.cardFooter}>
                <View style={styles.infoRow}>
                  <Ionicons name="mail-outline" size={14} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.footerText}>{card.email}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Ionicons name="call-outline" size={14} color="rgba(255,255,255,0.7)" />
                  <Text style={styles.footerText}>{card.phone}</Text>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>

          <Animated.View style={[styles.buttonContainer, buttonsStyle]}>
            <TouchableOpacity style={styles.primaryButton} onPress={onClose}>
              <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.gradientButton}>
                <Text style={styles.primaryButtonText}>명함 보관함으로</Text>
                <Ionicons name="arrow-forward" size={20} color="white" />
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={onContinueExchange || onClose}>
              <Text style={styles.secondaryButtonText}>계속 교환하기</Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
  },
  confetti: {
    position: 'absolute',
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  messageContainer: {
    marginTop: '20%',
    marginBottom: 32,
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#9CA3AF',
  },
  cardContainer: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 32,
    marginBottom: 32,
  },
  card: {
    width: '100%',
    maxWidth: 320,
    aspectRatio: 2 / 3.2,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  profilePhoto: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
  },
  categoryText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  name: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFF',
    lineHeight: 44,
  },
  company: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
  },
  position: {
    fontSize: 18,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
    paddingLeft: 28,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.2)',
    paddingTop: 16,
    gap: 8,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 32,
    gap: 12,
  },
  primaryButton: {},
  gradientButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    height: 56,
    borderRadius: 16,
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    height: 52,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4B5563',
    backgroundColor: 'rgba(31, 41, 55, 0.5)',
  },
  secondaryButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
