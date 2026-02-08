import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import type { WalletCardSummary } from '@/types/wallet';
import { contactsListStyles as styles } from '@/styles/components/lists/contactsList.styles';
import { searchWallet } from '@/api/wallet';
import MapViewScreen from '@/screens/map/MapView';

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

  const activeCards = cards.filter(card => !card.status || card.status !== 'TRASH');
  const deletedCards = cards.filter(card => card.status === 'TRASH');

  const thisWeekCards = activeCards.filter(card => {
    if (!card.meetAt) return false;
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return new Date(card.meetAt) > weekAgo;
  }).length;

  // 표시할 카드 결정 로직
  let filteredCards: WalletCardSummary[];

  if (activeTab === 'active' && searchResults && searchQuery.trim()) {
    // 1. API 검색 결과가 있으면 그 결과 표시
    filteredCards = searchResults;
  } else if (activeTab === 'trash' && searchQuery.trim()) {
    // 2. 휴지통일 경우 로컬 필터링 유지 (선택사항)
    filteredCards = deletedCards.filter(card =>
      card.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      card.tags?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  } else {
    // 3. 그 외의 경우 (활성 탭 검색 전, 또는 휴지통 검색어 없음) -> 전체 목록 표시
    // "한글자씩 치면 검색결과 바뀌는 로직" 제거됨
    filteredCards = activeTab === 'active' ? activeCards : deletedCards;
  }

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  // 탭 변경 핸들러
  const handleTabChange = (tab: 'active' | 'trash' | 'map') => {
    setActiveTab(tab);
    // 지도로 이동 시에는 onOpenMap을 호출하지 않음 (내부 렌더링)
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'active' && styles.tabActive]}
          onPress={() => handleTabChange('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.tabTextActive]}>
            보관함 ({activeCards.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'trash' && styles.tabActive]}
          onPress={() => handleTabChange('trash')}
        >
          <Text style={[styles.tabText, activeTab === 'trash' && styles.tabTextActive]}>
            휴지통 ({deletedCards.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'map' && styles.tabActive]}
          onPress={() => handleTabChange('map')}
        >
          <Text style={[styles.tabText, activeTab === 'map' && styles.tabTextActive]}>
            지도
          </Text>
        </TouchableOpacity>
      </View>

      {/* 지도 탭일 경우 지도 표시 (검색창, 통계 숨김) */}
      {activeTab === 'map' ? (
        <View style={{ flex: 1, marginTop: 10, borderRadius: 16, overflow: 'hidden' }}>
          <MapViewScreen
            cards={cards}
            onCardPress={onSelectCard}
          // onBack은 전달하지 않음 (탭 내부이므로)
          />
        </View>
      ) : (
        <>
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

          <ScrollView
            style={styles.list}
            contentContainerStyle={{ paddingBottom: 120 }}
            showsVerticalScrollIndicator={false}
          >
            {filteredCards.map((card, index) => {
              return (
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
                      <Feather name="home" size={14} color="#9CA3AF" />
                      <Text style={styles.cardCompany}>{card.organization}</Text>
                    </View>
                    {card.address && (
                      <View style={styles.cardRow}>
                        <Feather name="map-pin" size={14} color="#9CA3AF" />
                        <Text style={styles.cardLocation}>{card.address}</Text>
                      </View>
                    )}
                    {card.meetPlaceAddr && (
                      <View style={styles.cardRow}>
                        <Feather name="map-pin" size={14} color="#9CA3AF" />
                        <Text style={styles.cardLocation}>{card.meetPlaceAddr}</Text>
                      </View>
                    )}
                    {card.tags && typeof card.tags === 'string' ? (
                      <View style={styles.tags}>
                        {card.tags.split(',').map((tag, i) => (
                          <View key={i} style={styles.tag}>
                            <Text style={styles.tagText}>{tag.trim()}</Text>
                          </View>
                        ))}
                      </View>
                    ) : null}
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
              );
            })}
          </ScrollView>
        </>
      )}
    </View>
  );
}

