import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Dimensions, StyleSheet, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { fetchMyCardList, deleteMyCard, setMyCardAsMain } from '@/services/mycard';
import type { MyCardSummary } from '@/types/mycard';
import { getAllCardDesigns, getCardDesign } from '@/utils/cardDesign';
import { contactsListStyles as styles } from '@/styles/components/lists/contactsList.styles';

interface MyCardsPageProps {
  accessToken: string | null;
  cards?: Partial<MyCardSummary>[];
  onCardPress?: (cardId: number) => void;
  onCreateCard?: () => void;
  onClose?: () => void;
}

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2; // Leave more breathing room between tiles
const CARD_HEIGHT = CARD_WIDTH * 1.4; // Shorter cards so full layout fits on screen

export function MyCardsPage({
  accessToken,
  cards: propCards,
  onCardPress,
  onCreateCard,
  onClose,
}: MyCardsPageProps) {
  const [cards, setCards] = useState<MyCardSummary[]>(() => (propCards as MyCardSummary[]) || []);
  const [loading, setLoading] = useState(true);

  // 화면 진입 시 최신 데이터 로드
  useEffect(() => {
     loadCards();
  }, [accessToken]); 

  // 상위(AppHandlers)에서 갱신된 propCards가 내려오면 즉시 반영
  useEffect(() => {
    if (propCards) {
       console.log('[MyCardsPage] Props updated, count:', propCards.length);
       setCards(propCards as MyCardSummary[]);
       setLoading(false);
    }
  }, [propCards]);

  const loadCards = async () => {
    if (!accessToken) {
      setLoading(false);
      return;
    }
    try {
      const result = await fetchMyCardList(accessToken);
      if (result.success && result.data) {
        setCards(result.data.cards || []);
      } else {
        setCards([]);
      }
    } catch (error) {
      console.error(error);
      setCards([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading && cards.length === 0) {
    return (
      <View style={[localStyles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color="#8B5CF6" />
      </View>
    );
  }

  return (
    <View style={localStyles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100, paddingTop: 30 }}>
        <View style={localStyles.gridContainer}>
            {/* 카드 리스트 렌더링 */}
            {cards.map((card, index) => {
                const design = getCardDesign(card.designTemplate ?? card.cardType);
                const gradientColors = design.gradient || [design.bg, design.bg];
                const hasImage = !!card.profileImageUrl;
                
                return (
                    <TouchableOpacity 
                        key={card.cardId} 
                        style={[localStyles.card, { padding: 0, backgroundColor: 'transparent' }]}
                        onPress={() => onCardPress?.(card.cardId)}
                        activeOpacity={0.9}
                    >
                        {hasImage ? (
                            <ImageBackground
                                source={{ uri: card.profileImageUrl }}
                                style={{ flex: 1, borderRadius: 20, overflow: 'hidden' }}
                                resizeMode="cover"
                            >
                                <View style={{ flex: 1, padding: 14, justifyContent: 'space-between', backgroundColor: 'rgba(0,0,0,0.3)' }}>
                                    {/* 상단 아이콘 영역 */}
                                    <View style={localStyles.cardTop}>
                                        <View style={localStyles.iconCircle}>
                                            <Ionicons name="briefcase-outline" size={16} color="white" />
                                        </View>
                                        {/* 대표 명함인 경우 별 아이콘 표시 */}
                                        {card.isMainCard ? (
                                            <View style={[localStyles.iconCircle, { backgroundColor: 'rgba(255,165,0,0.8)' }]}>
                                                <Ionicons name="star" size={12} color="white" />
                                            </View>
                                        ) : null}
                                    </View>

                                    {/* 텍스트 내용 */}
                                    <View style={localStyles.cardContent}>
                                        <Text style={localStyles.cardName} numberOfLines={1}>
                                            {card.nickname || '이름 없음'}
                                        </Text>
                                        
                                        <View style={localStyles.tagContainer}>
                                            <Text style={localStyles.tagText} numberOfLines={1}>
                                                {card.organization || '소속 없음'}
                                            </Text>
                                        </View>
                                        <View style={[localStyles.tagContainer, { marginTop: 4 }]}>
                                            <Text style={localStyles.tagText} numberOfLines={1}>
                                                {card.position || '직책 없음'}
                                            </Text>
                                        </View>
                                    </View>
                                </View>
                            </ImageBackground>
                        ) : (
                            <LinearGradient
                                colors={gradientColors}
                                start={{ x: 0, y: 0 }}
                                end={{ x: 1, y: 1 }}
                                style={{ flex: 1, borderRadius: 20, padding: 14, justifyContent: 'space-between' }}
                            >
                                {/* 상단 아이콘 영역 */}
                                <View style={localStyles.cardTop}>
                                    <View style={localStyles.iconCircle}>
                                        <Ionicons name="briefcase-outline" size={16} color="white" />
                                    </View>
                                    {/* 대표 명함인 경우 별 아이콘 표시 */}
                                    {card.isMainCard ? (
                                        <View style={[localStyles.iconCircle, { backgroundColor: 'rgba(255,165,0,0.8)' }]}>
                                            <Ionicons name="star" size={12} color="white" />
                                        </View>
                                    ) : null}
                                </View>

                                {/* 텍스트 내용 */}
                                <View style={localStyles.cardContent}>
                                    <Text style={localStyles.cardName} numberOfLines={1}>
                                        {card.nickname || '이름 없음'}
                                    </Text>
                                    
                                    <View style={localStyles.tagContainer}>
                                        <Text style={localStyles.tagText} numberOfLines={1}>
                                            {card.organization || '소속 없음'}
                                        </Text>
                                    </View>
                                    <View style={[localStyles.tagContainer, { marginTop: 4 }]}>
                                        <Text style={localStyles.tagText} numberOfLines={1}>
                                            {card.position || '직책 없음'}
                                        </Text>
                                    </View>
                                </View>
                            </LinearGradient>
                        )}
                    </TouchableOpacity>
                );
            })}
             
             {/* 추가 버튼 카드 (항상 마지막에 표시) */}
             {onCreateCard ? (
                <TouchableOpacity 
                    style={[localStyles.card, localStyles.addCard]}
                    onPress={onCreateCard}
                >
                    <View style={localStyles.addCircle}>
                         <Ionicons name="add" size={32} color="#666" />
                    </View>
                    <Text style={{color: '#666', marginTop: 12, fontWeight: '600'}}>새 명함 추가</Text>
                </TouchableOpacity>
             ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const localStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#000000', // Deep black
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 60, // Safe area styling
        paddingBottom: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: 'white',
        backgroundColor: '#2A2A2A', 
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 4,
    },
    iconButton: {
        padding: 4,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        paddingHorizontal: 16,
        justifyContent: 'space-between',
    },
    card: {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        justifyContent: 'space-between',
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    addCard: {
        backgroundColor: '#1E1E1E',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#333',
        borderStyle: 'dashed',
        shadowOpacity: 0, // No shadow for add card
        elevation: 0,
    },
    addCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#2A2A2A',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    iconCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    cardContent: {
        marginBottom: 4,
    },
    cardName: {
        color: 'white',
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: {width: 0, height: 1},
        textShadowRadius: 3,
    },
    tagContainer: {
        backgroundColor: 'rgba(0,0,0,0.15)', // Semi-transparent black
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        alignSelf: 'flex-start',
        maxWidth: '100%',
    },
    tagText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        fontWeight: '500',
    }
});
