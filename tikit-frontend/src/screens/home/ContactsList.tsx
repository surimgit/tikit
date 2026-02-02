import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { contactsListStyles as styles } from '@/styles/screens/contactsList.styles';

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

