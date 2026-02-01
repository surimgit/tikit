import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';

interface ContactsListProps {
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
  onDeleteCard?: (id: string) => void;
  onRestoreCard?: (id: string) => void;
  onPermanentDelete?: (id: string) => void;
  onOpenMap?: () => void;
  onScanCard?: () => void;
  onBack?: () => void;
}

export function ContactsList({
  cards,
  onSelectCard,
  onDeleteCard,
  onRestoreCard,
  onPermanentDelete,
  onOpenMap,
  onScanCard,
  onBack
}: ContactsListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'active' | 'trash' | 'map'>('active');

  const activeCards = cards.filter(card => !card.deletedAt);
  const deletedCards = cards.filter(card => card.deletedAt);
  
  const thisWeekCards = activeCards.filter(card => {
    if (!card.exchangedAt) return false;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(card.exchangedAt) > weekAgo;
  }).length;

  const filteredCards = (activeTab === 'active' ? activeCards : deletedCards).filter(card => 
    card.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.company?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const handleMapClick = () => {
    setActiveTab('map');
    if (onOpenMap) onOpenMap();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {onBack && (
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>명함 보관함</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            보관함 ({activeCards.length})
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
        <TouchableOpacity
          style={[styles.tab, activeTab === 'map' && styles.tabActive]}
          onPress={handleMapClick}
        >
          <Text style={[styles.tabText, activeTab === 'map' && styles.tabTextActive]}>
            지도
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Feather name="search" size={18} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="이름, 회사, 태그로 검색..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {activeTab === 'active' && (
        <View style={styles.stats}>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>총 명함</Text>
            <Text style={styles.statValue}>{activeCards.length}장</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>이번 주</Text>
            <Text style={styles.statValue}>{thisWeekCards}장</Text>
          </View>
        </View>
      )}

      <ScrollView style={styles.list}>
        {filteredCards.map((card, index) => (
          <TouchableOpacity
            key={card.id ?? `${card.name}-${card.company}-${index}`}
            style={styles.card}
            onPress={() => onSelectCard(card)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(card.name)}</Text>
            </View>

            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{card.name}</Text>
                {activeTab === 'active' && onDeleteCard && (
                  <TouchableOpacity
                    onPress={() => onDeleteCard(card.id!)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather name="trash-2" size={18} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.cardPosition}>{card.position}</Text>
              <View style={styles.cardRow}>
                <Feather name="briefcase" size={14} color="#9CA3AF" />
                <Text style={styles.cardCompany}>{card.company}</Text>
              </View>
              {card.location?.address && (
                <View style={styles.cardRow}>
                  <Feather name="map-pin" size={14} color="#9CA3AF" />
                  <Text style={styles.cardLocation}>{card.location.address}</Text>
                </View>
              )}
              {card.tags && card.tags.length > 0 && (
                <View style={styles.tags}>
                  {card.tags.map((tag, index) => (
                    <View key={index} style={styles.tag}>
                      <Text style={styles.tagText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>

            {activeTab === 'trash' && (
              <View style={styles.trashButtons}>
                {onRestoreCard && (
                  <TouchableOpacity
                    style={styles.restoreButton}
                    onPress={() => onRestoreCard(card.id!)}
                  >
                    <Feather name="rotate-ccw" size={18} color="#10B981" />
                  </TouchableOpacity>
                )}
                {onPermanentDelete && (
                  <TouchableOpacity
                    style={styles.permanentDeleteButton}
                    onPress={() => onPermanentDelete(card.id!)}
                  >
                    <Feather name="x" size={18} color="#EF4444" />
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingTop: 20,
    backgroundColor: '#000000',
    gap: 12,
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 12,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#2D2833',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#7C3AED',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2D2833',
    borderRadius: 12,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
  },
  stats: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    gap: 10,
  },
  statItem: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#2D2833',
    borderRadius: 10,
  },
  statLabel: {
    fontSize: 11,
    color: '#9CA3AF',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#2D2833',
    borderRadius: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#7C3AED',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardPosition: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 6,
  },
  cardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 6,
  },
  cardLocation: {
    fontSize: 13,
    color: '#9CA3AF',
    marginLeft: 6,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
    gap: 6,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#3B3547',
    borderRadius: 12,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '500',
    color: '#A78BFA',
  },
  trashButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  restoreButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#10B98120',
    alignItems: 'center',
    justifyContent: 'center',
  },
  permanentDeleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EF444420',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
