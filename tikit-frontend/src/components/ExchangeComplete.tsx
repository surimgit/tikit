import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { getAllCardDesigns } from '@/utils/cardDesign';
import type { MyCardSummary } from '@/types/mycard';

interface ExchangeCompleteProps {
  card: MyCardSummary | null;
  onClose: () => void;
}

export function ExchangeComplete({ card, onClose }: ExchangeCompleteProps) {
  if (!card) return null;

  const cardDesign = getAllCardDesigns().find((design) => design.id === (card.cardType || 'blue')) ??
    getAllCardDesigns()[0];

  return (
    <Modal visible={true} transparent={false} animationType="slide">
      <View style={[styles.container, { backgroundColor: cardDesign.bg }]}>
        <View style={styles.content}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>교환 완료!</Text>
          <Text style={styles.subtitle}>명함이 보관함에 저장되었습니다</Text>

          <View style={styles.card}>
            <Text style={styles.name}>{card.nickname}</Text>
            <Text style={styles.position}>{card.position}</Text>
            <Text style={styles.company}>{card.organization}</Text>
          </View>

          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>확인</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  content: {
    alignItems: 'center',
    gap: 24,
    width: '100%',
  },
  emoji: {
    fontSize: 80,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    gap: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  position: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  company: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  button: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 16,
    marginTop: 16,
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
});
