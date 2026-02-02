import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { WalletCardSummary } from '@/types/wallet';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';
import { searchWallet } from '@/api/wallet';

interface ContactsListProps {
  accessToken?: string;
  cards: WalletCardSummary[];
  onSelectCard: (card: WalletCardSummary) => void;
  onDeleteCard?: (id: number) => void;
  onRestoreCard?: (id: number) => void;
  onPermanentDelete?: (id: number) => void;
  onOpenMap?: () => void;
  onScanCard?: () => void;
  onBack?: () => void;
}

export function ContactsList({
  accessToken,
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
  
  // API Search State
  const [searchResults, setSearchResults] = useState<WalletCardSummary[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // 검색 실행 함수
  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
      return;
    }

    // 휴지통에서는 로컬 필터링 사용 (API 미호출)
    if (activeTab === 'trash' || !accessToken) {
      setSearchResults(null);
      return;
    }

    setIsSearching(true);
    try {
      console.log('[ContactsList] Searching:', searchQuery);
      const results = await searchWallet(accessToken, searchQuery);
      setSearchResults(results);
    } catch (e) {
      console.error('Search failed:', e);
      setSearchResults(null);
    } finally {
      setIsSearching(false);
    }
  };

  // 검색어가 비워지면 결과 초기화
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults(null);
    }
  }, [searchQuery]);

  const activeCards = cards.filter(card => !card.status || card.status !== 'deleted');
  const deletedCards = cards.filter(card => card.status === 'deleted');
  
  const thisWeekCards = activeCards.filter(card => {
    if (!card.meetAt) return false;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(card.meetAt) > weekAgo;
  }).length;

  // 표시할 카드 결정 로직
  let filteredCards: WalletCardSummary[];

  if (activeTab === 'active' && searchResults && searchQuery.trim()) {
      // 1. API 검색 결과가 있으면 우선 표시
      filteredCards = searchResults;
  } else {
      // 2. 그 외의 경우 (기존 로직)
      const targetCards = activeTab === 'active' ? activeCards : deletedCards;
      
      // 검색어가 있을 때 로컬 필터링 (Api 검색 실패시 or 휴지통)
      // activeTab이 'active'여도 API 결과가 없으면(검색 전) 그냥 전체 보여주거나 로컬 검색
      // 여기서는 'active' 탭에서 검색어 입력 중엔(엔터 치기 전) 로컬 필터링을 보여줄지 결정해야 함
      // 기존 로직 유지: 입력 내용으로 실시간 로컬 필터링
      filteredCards = targetCards.filter(card => 
        card.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.tags?.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }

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
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleSearch}>
            <Feather name="arrow-right-circle" size={18} color="#6B7280" />
        </TouchableOpacity>
      </View>

      {isSearching && (
        <ActivityIndicator size="small" color="#6366f1" style={{ marginVertical: 10 }} />
      )}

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
            key={card.cardId ?? `${card.nickname}-${card.organization}-${index}`}
            style={styles.card}
            onPress={() => onSelectCard(card)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(card.nickname || 'N')}</Text>
            </View>

            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardName}>{card.nickname || '이름 없음'}</Text>
                {activeTab === 'active' && onDeleteCard && (
                  <TouchableOpacity
                    onPress={() => onDeleteCard(card.cardId!)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather name="trash-2" size={18} color="#EF4444" />
                  </TouchableOpacity>
                )}
              </View>
              <Text style={styles.cardPosition}>{card.position}</Text>
              <View style={styles.cardRow}>
                <Feather name="briefcase" size={14} color="#9CA3AF" />
                <Text style={styles.cardCompany}>{card.organization}</Text>
              </View>
              {card.meetPlaceAddr && (
                <View style={styles.cardRow}>
                  <Feather name="map-pin" size={14} color="#9CA3AF" />
                  <Text style={styles.cardLocation}>{card.meetPlaceAddr}</Text>
                </View>
              )}
              {card.tags && (
                <View style={styles.tags}>
                  <View style={styles.tag}>
                    <Text style={styles.tagText}>{card.tags}</Text>
                  </View>
                </View>
              )}
            </View>

            {activeTab === 'trash' && (
              <View style={styles.trashButtons}>
                {onRestoreCard && (
                  <TouchableOpacity
                    style={styles.restoreButton}
                    onPress={() => onRestoreCard(card.cardId!)}
                  >
                    <Feather name="rotate-ccw" size={18} color="#10B981" />
                  </TouchableOpacity>
                )}
                {onPermanentDelete && (
                  <TouchableOpacity
                    style={styles.permanentDeleteButton}
                    onPress={() => onPermanentDelete(card.cardId!)}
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

