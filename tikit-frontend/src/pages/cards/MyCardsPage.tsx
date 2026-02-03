import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { fetchMyCardList, deleteMyCard, setMyCardAsMain } from '@/services/mycard';
import type { MyCardSummary } from '@/types/mycard';
import { contactsListStyles as styles } from '@/styles/contactsList.styles';

interface MyCardsPageProps {
  accessToken: string | null;
  cards?: Partial<MyCardSummary>[];
  onCardPress?: (cardId: number) => void;
  onCreateCard?: () => void;
  onClose?: () => void;
}

export function MyCardsPage({
  accessToken,
  cards: propCards,
  onCardPress,
  onCreateCard,
  onClose,
}: MyCardsPageProps) {
  const [cards, setCards] = useState<MyCardSummary[]>(() => (propCards as MyCardSummary[]) || []);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCards = cards.filter(card =>
    card.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.organization?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    card.position?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  useEffect(() => {
     // [Fix] 화면 진입 시 무조건 최신 데이터 로드 (강제 동기화)
     loadCards();
  }, [accessToken]); // props 제거, 진입 시마다 로드

  /*
  useEffect(() => {
    // [Fix] propCards가 업데이트되면 항상 반영하도록 수정 (단순 초기화x)
    if (propCards) {
       console.log('[MyCardsPage] Props updated, count:', propCards.length);
       setCards(propCards as MyCardSummary[]);
       setLoading(false);
    } else {
       // prop 없으면 직접 로딩
       loadCards();
    }
  }, [propCards, accessToken]); // accessToken 갱신 시에도 재로드 고려
  */

  const loadCards = async () => {
    if (!accessToken) {
      console.warn('MyCardsPage: accessToken 없음');
      setLoading(false);
      return;
    }

    try {
      console.log('내 명함 목록 조회 시작');
      const result = await fetchMyCardList(accessToken);
      
      if (result.success && result.data) {
        setCards(result.data.cards || []);
        console.log(`명함 ${result.data.cards?.length || 0}개 조회 완료`);
      } else {
        console.warn('명함 목록 조회 실패:', result.message);
        setCards([]);
      }
    } catch (error) {
      console.error('명함 목록 조회 오류:', error);
      setCards([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadCards();
  };

  const handleDeleteCard = async (cardId: number) => {
    if (!accessToken) {
      console.warn('MyCardsPage: accessToken 없음');
      return;
    }

    try {
      console.log(`명함 삭제 시작: ${cardId}`);
      const result = await deleteMyCard(accessToken, cardId);
      
      if (result.success) {
        console.log(`명함 ${cardId} 삭제 완료`);
        // 목록에서 제거
        setCards(prev => prev.filter(c => c.cardId !== cardId));
      } else {
        console.warn('명함 삭제 실패:', result.errors);
      }
    } catch (error) {
      console.error('명함 삭제 오류:', error);
    }
  };

  const handleSetMainCard = async (cardId: number) => {
    if (!accessToken) {
      console.warn('MyCardsPage: accessToken 없음');
      return;
    }

    try {
      console.log(`대표 명함 설정 시작: ${cardId}`);
      const result = await setMyCardAsMain(accessToken, cardId);
      
      if (result.success) {
        console.log(`대표 명함 ${cardId} 설정 완료`);
        // 목록 새로고침
        loadCards();
      } else {
        console.warn('대표 명함 설정 실패:', result.message);
      }
    } catch (error) {
      console.error('대표 명함 설정 오류:', error);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: '#111827', justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={{ color: '#9CA3AF', marginTop: 12 }}>명함 불러오는 중...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {onClose && (
          <TouchableOpacity onPress={onClose} style={styles.backButton}>
            <Feather name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Text style={styles.title}>내 명함</Text>
      </View>

      <View style={styles.searchContainer}>
        <Feather name="search" size={18} color="#6B7280" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="이름, 회사, 직책으로 검색..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.stats}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>총 명함</Text>
          <Text style={styles.statValue}>{cards.length}장</Text>
        </View>
        {onCreateCard && (
          <TouchableOpacity onPress={onCreateCard} style={{ padding: 8, backgroundColor: '#3B82F6', borderRadius: 8 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>+ 추가</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        style={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor="#3B82F6"
          />
        }
      >
        {filteredCards.map((card) => (
          <TouchableOpacity
            key={card.cardId}
            style={styles.card}
            onPress={() => onCardPress?.(card.cardId)}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{getInitials(card.nickname || 'N')}</Text>
            </View>

            <View style={styles.cardContent}>
              <View style={styles.cardHeader}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text style={styles.cardName}>{card.nickname || '이름 없음'}</Text>
                  {card.isMainCard && (
                    <View style={{ marginLeft: 8, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#3B82F6', borderRadius: 4 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' }}>대표</Text>
                    </View>
                  )}
                  {card.isPublic && (
                    <View style={{ marginLeft: 4, paddingHorizontal: 6, paddingVertical: 2, backgroundColor: '#10B981', borderRadius: 4 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' }}>공개</Text>
                    </View>
                  )}
                </View>
                <TouchableOpacity
                  onPress={() => handleDeleteCard(card.cardId)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <Feather name="trash-2" size={18} color="#EF4444" />
                </TouchableOpacity>
              </View>
              <Text style={styles.cardPosition}>{card.position || '-'}</Text>
              <View style={styles.cardRow}>
                <Feather name="briefcase" size={14} color="#9CA3AF" />
                <Text style={styles.cardCompany}>{card.organization || '-'}</Text>
              </View>
              {card.cardEmail && (
                <View style={styles.cardRow}>
                  <Feather name="mail" size={14} color="#9CA3AF" />
                  <Text style={styles.cardLocation}>{card.cardEmail}</Text>
                </View>
              )}
              {card.personPhone && (
                <View style={styles.cardRow}>
                  <Feather name="phone" size={14} color="#9CA3AF" />
                  <Text style={styles.cardLocation}>{card.personPhone}</Text>
                </View>
              )}
              
              {!card.isMainCard && (
                <TouchableOpacity
                  style={{ marginTop: 8, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: '#374151', borderRadius: 6, alignSelf: 'flex-start' }}
                  onPress={() => handleSetMainCard(card.cardId)}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 11, fontWeight: '600' }}>⭐ 대표로 설정</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        ))}

        {filteredCards.length === 0 && (
          <View style={{ padding: 40, alignItems: 'center' }}>
            <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
              내 명함이 없습니다
            </Text>
            {onCreateCard && (
              <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>+ 추가 버튼으로 명함을 만들어보세요</Text>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}
