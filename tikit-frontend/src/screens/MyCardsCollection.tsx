import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { BusinessCard } from '../types';
import { getCategoryDesign } from '../utils/cardDesign';

interface MyCardsCollectionProps {
  myCards: Partial<BusinessCard>[];
  onAddCard: () => void;
  onEditCard: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onViewCard: (index: number) => void;
}

export function MyCardsCollection({
  myCards,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onViewCard,
}: MyCardsCollectionProps) {

  return (
    <View style={[styles.container, { backgroundColor: '#111827' }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>내 명함</Text>
        <TouchableOpacity style={styles.addButton} onPress={onAddCard}>
          <Text style={styles.addButtonText}>+ 추가</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {myCards.map((card, index) => {
          const design = getCategoryDesign(card.category || 'work');
          return (
            <TouchableOpacity
              key={index}
              style={[styles.card, { backgroundColor: design.bg }]}
              onPress={() => onViewCard(index)}
            >
              <Text style={styles.cardBadge}>{design.label}</Text>
              <Text style={styles.cardName}>{card.name}</Text>
              <Text style={styles.cardPosition}>{card.position}</Text>
              <Text style={styles.cardCompany}>{card.company}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
  },
  title: { fontSize: 28, fontWeight: 'bold' },
  addButton: {
    backgroundColor: '#3B82F6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  addButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  themeSelector: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  themeButton: {
    flex: 1,
    backgroundColor: '#1F2937',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  themeButtonActive: {
    borderColor: '#3B82F6',
  },
  themeText: { fontSize: 14, color: '#FFFFFF' },
  list: { flex: 1, paddingHorizontal: 20 },
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    gap: 6,
  },
  cardBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
    marginBottom: 8,
  },
  cardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  cardPosition: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  cardCompany: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
});
