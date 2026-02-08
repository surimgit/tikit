import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, ImageBackground } from 'react-native';
import { MyCardSummary } from '@/types/mycard';
import { getAllCardDesigns, CardDesign } from '@/utils/cardDesign';
import { myCardsCollectionStyles as styles } from '@/styles/screens/cards/myCardsCollection.styles';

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

  const allDesigns = getAllCardDesigns();
  const getCardDesign = (cardType?: string): CardDesign => {
    return allDesigns.find(d => d.id === cardType) || allDesigns[0];
  };

  return (
    <View style={[styles.container, { backgroundColor: '#111827' }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: '#FFFFFF' }]}>내 명함</Text>
        <TouchableOpacity style={styles.addCardContainer} onPress={onAddCard}>
          <Text style={styles.addText}>+ 추가</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.listContent}>
        {Array.isArray(myCards) && myCards.length > 0 ? (
          <View style={styles.columnWrapper}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
                {myCards.map((card, index) => {
                    const design = getCardDesign(card.cardType || 'blue');
                    const hasImage = !!card.profileImageUrl;

                    return (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.cardContainer, 
                            { 
                                backgroundColor: hasImage ? 'transparent' : design.bg,
                                marginBottom: 16,
                                overflow: 'hidden'
                            }
                        ]}
                        onPress={() => onViewCard(index)}
                    >
                        {hasImage ? (
                            <ImageBackground
                                source={{ uri: card.profileImageUrl }}
                                style={{ width: '100%', height: '100%' }}
                                resizeMode="cover"
                            >
                                <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', padding: 16, justifyContent: 'center' }}>
                                    <Text style={styles.cardName}>{card.nickname}</Text>
                                    <Text style={styles.cardText}>{card.position}</Text>
                                    <Text style={styles.cardSubText}>{card.organization}</Text>
                                </View>
                            </ImageBackground>
                        ) : (
                            <View style={{ flex: 1, padding: 16, justifyContent: 'center' }}>
                                <Text style={styles.cardName}>{card.nickname}</Text>
                                <Text style={styles.cardText}>{card.position}</Text>
                                <Text style={styles.cardSubText}>{card.organization}</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                    );
                })}
            </View>
          </View>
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
