import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BusinessCard } from '@/types/index';

// 화면 너비에 맞춰 카드 크기 계산 (여백 제외)
const { width } = Dimensions.get('window');
const CARD_GAP = 16;
const CARD_WIDTH = (width - (CARD_GAP * 3)) / 2; // (화면너비 - 여백3개) / 2
const CARD_HEIGHT = CARD_WIDTH * 1.85; // 피그마처럼 세로로 길게

interface MyCardsCollectionProps {
  myCards: Partial<BusinessCard>[];
  onAddCard: () => void;
  onEditCard: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onViewCard: (index: number) => void;
  onBack?: () => void;
}

export function MyCardsCollection({
  myCards,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onViewCard,
  onBack,
}: MyCardsCollectionProps) {

  console.log('🎴 MyCardsCollection 렌더링:', {
    myCardsLength: myCards.length,
    myCards: myCards
  });

  // 카드 디자인 헬퍼 함수 (designType별 색상)
  const getCardGradient = (designType?: string): string[] => {
    switch (designType) {
      case 'blue': return ['#3B82F6', '#1D4ED8']; // 파란색
      case 'green': return ['#10B981', '#059669']; // 초록색
      case 'red': return ['#EF4444', '#DC2626']; // 빨간색
      case 'brown': return ['#92400E', '#78350F']; // 갈색
      case 'purple': return ['#7C3AED', '#6D28D9']; // 보라색
      case 'orange': return ['#F59E0B', '#D97706']; // 주황색
      case 'pink': return ['#EC4899', '#DB2777']; // 핑크색
      default: return ['#3B82F6', '#1D4ED8']; // 기본값 파란색
    }
  };

  const getCardIcon = (category?: string) => {
    switch (category) {
      case 'school': return 'book-open';
      case 'fan': return 'heart';
      case 'game': return 'play-circle';
      default: return 'briefcase'; // work
    }
  };

  // 렌더링: 개별 카드 아이템
  const renderItem = ({ item, index }: { item: Partial<BusinessCard> | { isAddButton: boolean }, index: number }) => {

    // 1. "새 명함 만들기" 버튼 (리스트의 마지막 요소로 추가됨)
    if ('isAddButton' in item) {
      return (
        <TouchableOpacity
          onPress={onAddCard}
          style={[styles.cardContainer, styles.addButton]}
          activeOpacity={0.7}
        >
          <View style={styles.addIconCircle}>
            <Feather name="plus" size={24} color="#9CA3AF" />
          </View>
          <Text style={styles.addText}>새 명함 만들기</Text>
        </TouchableOpacity>
      );
    }

    // 2. 실제 명함 카드
    const gradientColors = getCardGradient(item.designType as string);
    const iconName = getCardIcon(item.category as string);

    return (
      <TouchableOpacity
        onPress={() => onViewCard(index)}
        style={styles.cardContainer}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradientColors}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* 상단: 아이콘 */}
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Feather name={iconName as any} size={18} color="white" />
            </View>
          </View>

          {/* 하단: 텍스트 정보 */}
          <View style={styles.cardContent}>
            <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.cardCompany} numberOfLines={1}>{item.company}</Text>
            <Text style={styles.cardPosition} numberOfLines={1}>{item.position}</Text>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // 리스트 데이터 준비 (기존 카드들 + 마지막에 '추가 버튼'용 가짜 데이터)
  const listData = [...myCards, { isAddButton: true }];

  return (
    <SafeAreaView style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>내 명함 모음</Text>
      </View>

      {/* 그리드 리스트 */}
      <FlatList
        data={listData}
        renderItem={renderItem}
        keyExtractor={(item, index) => index.toString()}
        numColumns={2} // 2열 격자
        columnWrapperStyle={styles.row} // 열 간격 스타일
        contentContainerStyle={styles.listContent} // 전체 여백
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000', // 검정색 배경 (교환 페이지와 동일)
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  listContent: {
    padding: CARD_GAP,
    paddingBottom: 100, // 하단 탭바 가리지 않게 여백
  },
  row: {
    justifyContent: 'space-between',
    marginBottom: CARD_GAP,
  },
  cardContainer: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 20,
    overflow: 'hidden',
    // 그림자
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 10,
  },
  cardGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  // 카드 내부 스타일
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardContent: {
    gap: 6,
  },
  cardName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '500',
  },
  cardPosition: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
  },
  // 추가 버튼 스타일
  addButton: {
    backgroundColor: '#1F2937', // Gray-800
    borderWidth: 2,
    borderColor: '#374151', // Gray-700
    borderStyle: 'dashed', // 점선 테두리
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  addIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addText: {
    color: '#9CA3AF', // Gray-400
    fontSize: 14,
    fontWeight: '600',
  },
});
