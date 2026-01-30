import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { BusinessCard } from '@/types';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';

interface ContactsListProps {
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
  onDeleteCard?: (cardId: string) => void;
  onRestoreCard?: (cardId: string) => void;
  onPermanentDelete?: (cardId: string) => void;
  onOpenMap?: () => void;
  onScanCard?: () => void;
}

export function ContactsList({ 
  cards, 
  onSelectCard,
  onDeleteCard,
  onRestoreCard,
  onPermanentDelete,
  onOpenMap,
  onScanCard
}: ContactsListProps) {
  // 검색 및 탭 상태
  const [searchQuery, setSearchQuery] = useState(''); // 명함 검색 쿼리
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active'); // 현재 탭 (활성/삭제)

  const activeCards = cards.filter(card => !card.deletedAt);
  const deletedCards = cards.filter(card => card.deletedAt);

  const filteredCards = (activeTab === 'active' ? activeCards : deletedCards).filter(card => 
    card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.company?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <View style={styles.container}>
      
      {/* ✂️ [삭제됨] 여기에 있던 <View style={styles.header}> 부분을 지웠습니다! */}

      {/* 탭 버튼 영역 */}
      <View style={[styles.tabs, { marginTop: 20 }]}> 
        {/* 상단바가 없어졌으니 위에 약간 여백(marginTop: 20)을 줬습니다 */}
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            활성 ({activeCards.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trash' && styles.tabActive]}
          onPress={() => setActiveTab('trash')}
        >
          <Text style={[styles.tabText, activeTab === 'trash' && styles.tabTextActive]}>
            휴지통 ({deletedCards.length})
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="이름, 회사, 직책 검색..."
        placeholderTextColor="#6B7280"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <ScrollView style={styles.list}>
        {filteredCards.map((card) => (
          <TouchableOpacity
            key={card.id}
            style={styles.card}
            onPress={() => onSelectCard(card)}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardName}>{card.name}</Text>
              <Text style={styles.cardPosition}>{card.position}</Text>
              <Text style={styles.cardCompany}>{card.company}</Text>
            </View>
            {activeTab === 'active' && onDeleteCard && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => onDeleteCard(card.id!)}
              >
                <Text style={styles.deleteText}>🗑️</Text>
              </TouchableOpacity>
            )}
            {activeTab === 'trash' && (
              <View style={styles.trashButtons}>
                {onRestoreCard && (
                  <TouchableOpacity
                    style={styles.restoreButton}
                    onPress={() => onRestoreCard(card.id!)}
                  >
                    <Text style={styles.restoreText}>↻</Text>
                  </TouchableOpacity>
                )}
                {onPermanentDelete && (
                  <TouchableOpacity
                    style={styles.permanentDeleteButton}
                    onPress={() => onPermanentDelete(card.id!)}
                  >
                    <Text style={styles.permanentDeleteText}>✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}