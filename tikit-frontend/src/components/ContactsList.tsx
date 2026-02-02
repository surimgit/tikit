<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { BusinessCard } from '@/types';
import { searchWallet } from '@/api/wallet';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';

interface ContactsListProps {
  accessToken?: string;
  cards: BusinessCard[];
  onSelectCard: (card: BusinessCard) => void;
=======
import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';

interface ContactsListProps {
  cards: any[];
  onSelectCard: (card: any) => void;
>>>>>>> 4b912047f9b551882a09afbe18debfdd3a5ec93a
  onDeleteCard?: (cardId: number) => void;
  onRestoreCard?: (cardId: number) => void;
  onPermanentDelete?: (cardId: number) => void;
  onOpenMap?: () => void;
  onScanCard?: () => void;
}

export function ContactsList({ 
  accessToken,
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
  const [searchResults, setSearchResults] = useState<BusinessCard[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);

  // 검색 실행 함수 (엔터 키 입력 시 또는 명시적 호출 시)
  const handleSearch = async () => {
    // 검색어가 없으면 결과 초기화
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
      // 에러 시 로컬 필터링으로 폴백하거나 에러 표시? 현재는 null로 두어 로컬 필터링 타게 함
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

  const activeCards = cards.filter(card => !card.deletedAt);
  const deletedCards = cards.filter(card => card.deletedAt);

  // 표시할 카드 결정
  let filteredCards: BusinessCard[];

  // 1. 활성 탭이고, 검색 결과가 있고, 검색어가 있으면 => 검색 결과 사용
  if (activeTab === 'active' && searchResults && searchQuery.trim()) {
    filteredCards = searchResults;
  } 
  // 2. 검색 중인 경우 (로딩) => 기존 목록 유지하거나 빈 목록 보여주기? 일단 기존 렌더링 유지
  // 3. 그 외의 경우 (휴지통이거나, 검색어 없거나, 로컬 필터링 fallback)
  else {
    const targetCards = activeTab === 'active' ? activeCards : deletedCards;
    
    // activeTab이 'trash'일 때만 로컬 검색 적용
    // activeTab이 'active'일 때는, 엔터 치기 전까지는 전체 목록 보여줌 (혼란 방지)
    if (searchQuery.trim() && activeTab === 'trash') {
      filteredCards = targetCards.filter(card => {
        const query = searchQuery.toLowerCase();
        const name = (card.name ?? '').toLowerCase();
        const company = (card.company ?? '').toLowerCase();
        return name.includes(query) || company.includes(query);
      });
    } else {
      filteredCards = targetCards;
    }
  }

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

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="이름, 회사, 직책 검색 (Enter)..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
        />
        <TouchableOpacity onPress={handleSearch}>
          <Text style={{ fontSize: 20 }}>🔍</Text>
        </TouchableOpacity>
      </View>

      {isSearching && (
        <ActivityIndicator size="small" color="#6366f1" style={{ marginVertical: 10 }} />
      )}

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
