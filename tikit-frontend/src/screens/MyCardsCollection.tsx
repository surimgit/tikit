import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { MyCardSummary } from '@/types/mycard';
import { getCardDesign } from '@/utils/cardDesign';
import { styles } from '@/styles/myCardsCollection.styles';

interface MyCardsCollectionProps {
  myCards: Partial<MyCardSummary>[];
  onAddCard: () => void;
  onEditCard: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onViewCard: (index: number) => void;
}

export function MyCardsCollection({
  myCards = [],
  onAddCard,
  onEditCard,
  onDeleteCard,
  onViewCard,
}: MyCardsCollectionProps) {
  console.log('🎴 MyCardsCollection 렌더링됨, myCards:', JSON.stringify(myCards, null, 2));

  return (
    <View style={[styles.container, { backgroundColor: '#111827' }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>내 명함</Text>
        <TouchableOpacity style={styles.addButton} onPress={onAddCard}>
          <Text style={styles.addButtonText}>+ 추가</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.list}>
        {Array.isArray(myCards) && myCards.length > 0 ? (
          myCards.map((card, index) => {
            const design = getCardDesign(card.cardType || 'blue');
            return (
              <TouchableOpacity
                key={index}
                style={[styles.card, { backgroundColor: design.bg }]}
                onPress={() => onViewCard(index)}
              >
                <Text style={styles.cardName}>{card.nickname}</Text>
                <Text style={styles.cardPosition}>{card.position}</Text>
                <Text style={styles.cardCompany}>{card.organization}</Text>
              </TouchableOpacity>
            );
          })
        ) : (
          <View style={{ padding: 20, alignItems: 'center' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 14 }}>내 명함이 없습니다</Text>
            <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>+ 추가 버튼으로 명함을 만들어보세요</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
