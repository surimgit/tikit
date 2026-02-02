import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { fetchMyCardList, deleteMyCard, setMyCardAsMain } from '@/services/mycard';
import type { MyCardSummary } from '@/types/mycard';
import { styles } from '@/styles/myCardsCollection.styles';

interface MyCardsPageProps {
  accessToken: string | null;
  onCardPress?: (cardId: number) => void;
  onCreateCard?: () => void;
  onClose?: () => void;
}

export function MyCardsPage({
  accessToken,
  onCardPress,
  onCreateCard,
  onClose,
}: MyCardsPageProps) {
  const [cards, setCards] = useState<MyCardSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadCards();
  }, []);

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
    <View style={[styles.container, { backgroundColor: '#111827' }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: '#FFFFFF' }]}>내 명함</Text>
        {onCreateCard && (
          <TouchableOpacity style={styles.addButton} onPress={onCreateCard}>
            <Text style={styles.addButtonText}>+ 추가</Text>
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
        {cards.length > 0 ? (
          cards.map((card) => (
            <View key={card.cardId} style={[styles.card, { backgroundColor: '#1F2937', marginBottom: 12 }]}>
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => onCardPress?.(card.cardId)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                  <Text style={[styles.cardName, { color: '#FFFFFF' }]}>{card.nickname || '이름 없음'}</Text>
                  {card.isMainCard && (
                    <View style={{ marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: '#3B82F6', borderRadius: 4 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' }}>대표</Text>
                    </View>
                  )}
                  {card.isPublic && (
                    <View style={{ marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, backgroundColor: '#10B981', borderRadius: 4 }}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' }}>공개</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.cardPosition, { color: '#D1D5DB' }]}>{card.position || '-'}</Text>
                <Text style={[styles.cardCompany, { color: '#9CA3AF' }]}>{card.organization || '-'}</Text>
                {card.cardEmail && (
                  <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 4 }}>📧 {card.cardEmail}</Text>
                )}
                {card.personPhone && (
                  <Text style={{ color: '#6B7280', fontSize: 12, marginTop: 2 }}>📱 {card.personPhone}</Text>
                )}
              </TouchableOpacity>
              
              <View style={{ flexDirection: 'row', gap: 8, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#374151' }}>
                {!card.isMainCard && (
                  <TouchableOpacity
                    style={{ flex: 1, padding: 8, backgroundColor: '#3B82F6', borderRadius: 8, alignItems: 'center' }}
                    onPress={() => handleSetMainCard(card.cardId)}
                  >
                    <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>⭐ 대표 설정</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={{ flex: 1, padding: 8, backgroundColor: '#EF4444', borderRadius: 8, alignItems: 'center' }}
                  onPress={() => handleDeleteCard(card.cardId)}
                >
                  <Text style={{ color: '#FFFFFF', fontSize: 12, fontWeight: '600' }}>🗑️ 삭제</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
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
