import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { BusinessCard } from '@/types/legacy';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';

interface ContactsListProps {
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
  onDeleteCard?: (cardId: number) => void;
  onRestoreCard?: (cardId: number) => void;
  onPermanentDelete?: (cardId: number) => void;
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

  const filteredCards = (activeTab === 'active' ? activeCards : deletedCards).filter(card => {
    const query = searchQuery.toLowerCase();
    const name = (card.name ?? '').toLowerCase();
    const company = (card.company ?? '').toLowerCase();
    return name.includes(query) || company.includes(query);
  });

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>보관함</Text>
        <View style={styles.headerButtons}>
          {onOpenMap && (
            <TouchableOpacity style={styles.iconButton} onPress={onOpenMap}>
              <Text style={styles.iconText}>🗺️</Text>
            </TouchableOpacity>
          )}
          {onScanCard && (
            <TouchableOpacity style={styles.iconButton} onPress={onScanCard}>
              <Text style={styles.iconText}>📷</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.tabs}>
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
            key={card.id?.toString()}
            style={styles.card}
            onPress={() => onSelectCard(card)}
          >
            <View style={styles.cardContent}>
              <Text style={styles.cardName}>{card.name}</Text>
              <Text style={styles.cardPosition}>{card.position}</Text>
              <Text style={styles.cardCompany}>{card.company}</Text>
            </View>
            {activeTab === 'active' && onDeleteCard && card.id !== undefined && (
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => onDeleteCard(card.id!)}
              >
                <Text style={styles.deleteText}>🗑️</Text>
              </TouchableOpacity>
            )}
            {activeTab === 'trash' && (
              <View style={styles.trashButtons}>
                {onRestoreCard && card.id !== undefined && (
                  <TouchableOpacity
                    style={styles.restoreButton}
                    onPress={() => onRestoreCard(card.id!)}
                  >
                    <Text style={styles.restoreText}>↻</Text>
                  </TouchableOpacity>
                )}
                {onPermanentDelete && card.id !== undefined && (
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
