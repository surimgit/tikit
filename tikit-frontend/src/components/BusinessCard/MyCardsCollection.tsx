import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { BusinessCard } from '@/types';
import { myCardsCollectionStyles as styles, CARD_WIDTH, CARD_ASPECT_RATIO } from '@/styles/screens/myCardsCollection.styles';

interface MyCardsCollectionProps {
  myCards: Partial<BusinessCard>[];
  onAddCard: () => void;
  onEditCard: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onViewCard: (index: number) => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function MyCardsCollection({
  myCards,
  onAddCard,
  onEditCard,
  onDeleteCard,
  onViewCard,
  theme = 'dark',
}: MyCardsCollectionProps) {

  // --- 테마별 색상 설정 ---
  const themeColors = {
    dark: {
      bg: '#111827', // gray-900
      headerBg: '#111827',
      textPrimary: '#FFFFFF',
      textSecondary: '#9CA3AF',
      border: '#1F2937', // gray-800
      cardAddBg: '#374151', // gray-700
      cardAddBorder: '#374151',
      cardAddText: '#9CA3AF',
    },
    light: {
      bg: '#FFFFFF',
      headerBg: '#FFFFFF',
      textPrimary: '#111827', // gray-900
      textSecondary: '#4B5563',
      border: '#E5E7EB', // gray-200
      cardAddBg: '#F3F4F6', // gray-100
      cardAddBorder: '#D1D5DB',
      cardAddText: '#4B5563',
    },
    otaku: {
      bg: '#FDF4FF', // pink-50 equivalent (simplified)
      headerBg: 'rgba(255,255,255,0.8)',
      textPrimary: '#581C87', // purple-900
      textSecondary: '#9333EA', // purple-600
      border: '#E9D5FF', // purple-200
      cardAddBg: '#FFFFFF',
      cardAddBorder: '#D8B4FE',
      cardAddText: '#9333EA',
    },
  };

  const currentTheme = themeColors[theme];

  // --- 카테고리별 디자인 헬퍼 (React Native용) ---
  const getCategoryGradient = (category: string = 'work'): string[] => {
    switch (category) {
      case 'school': return ['#F59E0B', '#EF4444']; // Orange to Red
      case 'club': return ['#10B981', '#3B82F6'];   // Emerald to Blue
      case 'game': return ['#8B5CF6', '#EC4899'];   // Violet to Pink
      case 'work':
      default: return ['#3B82F6', '#06B6D4'];      // Blue to Cyan
    }
  };

  const getCategoryIcon = (category: string = 'work'): keyof typeof Feather.glyphMap => {
    switch (category) {
      case 'school': return 'book';
      case 'club': return 'users';
      case 'game': return 'target'; // Feather에 gamepad 없으면 target 사용
      case 'work':
      default: return 'briefcase';
    }
  };

  // --- 삭제 핸들러 (Alert 사용) ---
  const handleDelete = (index: number) => {
    Alert.alert(
      '명함 삭제',
      '정말로 이 명함을 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        { 
          text: '삭제', 
          style: 'destructive', 
          onPress: () => onDeleteCard(index) 
        },
      ]
    );
  };

  // --- 렌더링: 개별 명함 ---
  const renderCard = ({ item, index }: { item: Partial<BusinessCard>; index: number }) => {
    const iconName = getCategoryIcon(item.category);
    const gradientColors = getCategoryGradient(item.category);

    return (
      <TouchableOpacity
        style={styles.cardContainer}
        onPress={() => onViewCard(index)}
        activeOpacity={0.9}
      >
        <LinearGradient
          colors={gradientColors}
          style={styles.cardGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          {/* Header: Icon & Buttons */}
          <View style={styles.cardHeader}>
            <View style={styles.iconCircle}>
              <Feather name={iconName} size={16} color="#000" />
            </View>
            
            {/* Action Buttons */}
            <View style={styles.actionButtons}>
              <TouchableOpacity 
                onPress={(e) => { e.stopPropagation(); onEditCard(index); }}
                style={styles.actionBtn}
              >
                <Feather name="edit-2" size={14} color="white" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={(e) => { e.stopPropagation(); handleDelete(index); }}
                style={[styles.actionBtn, { backgroundColor: 'rgba(220, 38, 38, 0.8)' }]}
              >
                <Feather name="trash-2" size={14} color="white" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Content */}
          <View style={styles.cardContent}>
            <Text style={styles.cardName} numberOfLines={1}>{item.name}</Text>
            <View style={styles.cardDetails}>
              <Text style={styles.cardText} numberOfLines={1}>{item.company}</Text>
              <Text style={styles.cardSubText} numberOfLines={1}>{item.position}</Text>
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  // --- 렌더링: 명함 추가 버튼 ---
  const renderAddButton = () => (
    <TouchableOpacity
      style={[
        styles.cardContainer,
        styles.addCardContainer,
        { 
          borderColor: currentTheme.cardAddBorder,
          backgroundColor: theme === 'otaku' ? 'rgba(255,255,255,0.6)' : 'transparent' 
        }
      ]}
      onPress={onAddCard}
    >
      <View style={[styles.addIconCircle, { backgroundColor: currentTheme.cardAddBg }]}>
        <Feather name="plus" size={24} color={currentTheme.cardAddText} />
      </View>
      <Text style={[styles.addText, { color: currentTheme.cardAddText }]}>
        새 명함 만들기
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: currentTheme.bg }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: currentTheme.border }]}>
        <Text style={[styles.headerTitle, { color: currentTheme.textPrimary }]}>
          내 명함 모음
        </Text>
      </View>

      {/* Grid List */}
      <FlatList
        data={[...myCards, { isAddButton: true } as any]} // 마지막에 추가 버튼용 더미 데이터
        keyExtractor={(_, index) => index.toString()}
        renderItem={({ item, index }) => {
          if (item.isAddButton) return renderAddButton();
          return renderCard({ item, index });
        }}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
