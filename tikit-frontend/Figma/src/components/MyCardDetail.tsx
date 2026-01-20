import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { BusinessCard } from '../types';
import { getCategoryDesign } from '../utils/cardDesign';

interface MyCardDetailProps {
  card: Partial<BusinessCard>;
  onBack: () => void;
  onEdit: () => void;
  onViewSharedWith: () => void;
  onViewTimeline: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function MyCardDetail({
  card,
  onBack,
  onEdit,
  onViewSharedWith,
  onViewTimeline,
  theme = 'dark',
}: MyCardDetailProps) {
  const design = getCategoryDesign(card.category || 'work');
  const sharedCount = card.sharedWith?.filter(s => !s.deletedAt).length || 0;
  const historyCount = card.history?.length || 0;

  return (
    <Modal visible={true} animationType="slide">
      <ScrollView style={[styles.container, { backgroundColor: design.bg }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={onEdit} style={styles.editButton}>
            <Text style={styles.editText}>수정</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.cardSection}>
          <Text style={styles.badge}>{design.label}</Text>
          <Text style={styles.name}>{card.name}</Text>
          <Text style={styles.position}>{card.position}</Text>
          <Text style={styles.company}>{card.company}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={onViewSharedWith}>
            <Text style={styles.actionIcon}>👥</Text>
            <Text style={styles.actionText}>공유됨</Text>
            <Text style={styles.actionCount}>{sharedCount}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={onViewTimeline}>
            <Text style={styles.actionIcon}>📅</Text>
            <Text style={styles.actionText}>변경 이력</Text>
            <Text style={styles.actionCount}>{historyCount}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 60,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backText: { color: '#FFFFFF', fontSize: 24 },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  editText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  cardSection: {
    padding: 32,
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
    marginBottom: 16,
  },
  name: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  position: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.9)',
  },
  company: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.7)',
  },
  actions: {
    padding: 20,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 16,
    padding: 20,
    gap: 12,
  },
  actionIcon: { fontSize: 24 },
  actionText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  actionCount: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
