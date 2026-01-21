import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { BusinessCard } from '../types';

interface ContactsListProps {
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
  onDeleteCard?: (cardId: string) => void;
  onRestoreCard?: (cardId: string) => void;
  onPermanentDelete?: (cardId: string) => void;
  onOpenMap?: () => void;
  onScanCard?: () => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function ContactsList({ 
  cards, 
  onSelectCard,
  onDeleteCard,
  onRestoreCard,
  onPermanentDelete,
  onOpenMap,
  onScanCard,
  theme = 'dark'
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

  const isDark = theme === 'dark';
  const styles = getStyles(isDark);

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

function getStyles(isDark: boolean) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: isDark ? '#111827' : '#F9FAFB' },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: isDark ? '#FFFFFF' : '#111827',
    },
    headerButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    iconButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: isDark ? '#1F2937' : '#E5E7EB',
      justifyContent: 'center',
      alignItems: 'center',
    },
    iconText: { fontSize: 20 },
    tabs: {
      flexDirection: 'row',
      paddingHorizontal: 20,
      gap: 12,
      marginBottom: 16,
    },
    tab: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: isDark ? '#1F2937' : '#E5E7EB',
    },
    tabActive: {
      backgroundColor: '#3B82F6',
    },
    tabText: {
      fontSize: 14,
      fontWeight: '600',
      color: isDark ? '#9CA3AF' : '#6B7280',
    },
    tabTextActive: {
      color: '#FFFFFF',
    },
    searchInput: {
      marginHorizontal: 20,
      marginBottom: 16,
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderRadius: 12,
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      color: isDark ? '#FFFFFF' : '#111827',
      fontSize: 16,
    },
    list: {
      flex: 1,
      paddingHorizontal: 20,
    },
    card: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: isDark ? '#1F2937' : '#FFFFFF',
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
    },
    cardContent: {
      flex: 1,
      gap: 4,
    },
    cardName: {
      fontSize: 18,
      fontWeight: '600',
      color: isDark ? '#FFFFFF' : '#111827',
    },
    cardPosition: {
      fontSize: 14,
      color: isDark ? '#D1D5DB' : '#6B7280',
    },
    cardCompany: {
      fontSize: 12,
      color: isDark ? '#9CA3AF' : '#9CA3AF',
    },
    deleteButton: {
      padding: 8,
    },
    deleteText: {
      fontSize: 20,
    },
    trashButtons: {
      flexDirection: 'row',
      gap: 8,
    },
    restoreButton: {
      padding: 8,
    },
    restoreText: {
      fontSize: 20,
      color: '#10B981',
    },
    permanentDeleteButton: {
      padding: 8,
    },
    permanentDeleteText: {
      fontSize: 20,
      color: '#EF4444',
    },
  });
}
