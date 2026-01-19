import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { BusinessCard } from '../types';

interface CardDetailProps {
  card: BusinessCard;
  onBack: () => void;
  onUpdate?: (card: BusinessCard) => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function CardDetail({ card, onBack, onUpdate, theme = 'dark' }: CardDetailProps) {
  const isDark = theme === 'dark';

  return (
    <Modal visible={true} animationType="slide">
      <View style={[styles.container, { backgroundColor: isDark ? '#111827' : '#F9FAFB' }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>명함 상세</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView style={styles.content}>
          <View style={[styles.card, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}>
            <Text style={[styles.name, { color: isDark ? '#FFFFFF' : '#111827' }]}>{card.name}</Text>
            <Text style={[styles.position, { color: isDark ? '#D1D5DB' : '#6B7280' }]}>{card.position}</Text>
            <Text style={[styles.company, { color: isDark ? '#9CA3AF' : '#9CA3AF' }]}>{card.company}</Text>
            
            {card.email && (
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📧</Text>
                <Text style={[styles.infoText, { color: isDark ? '#D1D5DB' : '#374151' }]}>{card.email}</Text>
              </View>
            )}
            
            {card.phone && (
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📱</Text>
                <Text style={[styles.infoText, { color: isDark ? '#D1D5DB' : '#374151' }]}>{card.phone}</Text>
              </View>
            )}
            
            {card.address && (
              <View style={styles.infoRow}>
                <Text style={styles.infoIcon}>📍</Text>
                <Text style={[styles.infoText, { color: isDark ? '#D1D5DB' : '#374151' }]}>{card.address}</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: { padding: 8 },
  backText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold' },
  content: { flex: 1, padding: 20 },
  card: { borderRadius: 16, padding: 24, gap: 12 },
  name: { fontSize: 28, fontWeight: 'bold' },
  position: { fontSize: 18, marginTop: 4 },
  company: { fontSize: 16 },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  infoIcon: { fontSize: 20 },
  infoText: { fontSize: 16, flex: 1 },
});
