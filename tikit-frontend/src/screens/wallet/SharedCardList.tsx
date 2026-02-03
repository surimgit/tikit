import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { sharedCardListStyles as styles } from '@/styles/components/lists/sharedCardList.styles';

interface SharedCard {
  id: string;
  name: string;
  company: string;
  timestamp: string;
  initial: string;
  isDeleted: boolean;
}

interface SharedCardListProps {
  cardOwnerName: string;
  cardCategory: string;
  primaryColor?: string;
  onBack: () => void;
}

export function SharedCardList({ 
  cardOwnerName, 
  cardCategory, 
  primaryColor = '#6366F1',
  onBack 
}: SharedCardListProps) {
  const [activeTab, setActiveTab] = useState<'active' | 'trash'>('active');

  // 더미 데이터
  const dummySharedCards: SharedCard[] = __DEV__ ? [
    {
      id: '1',
      name: '강다혜',
      company: 'Innovation Labs',
      timestamp: '3일 전',
      initial: '강',
      isDeleted: false,
    },
    {
      id: '2',
      name: '박준영',
      company: 'Venture Partners',
      timestamp: '1주 전',
      initial: '박',
      isDeleted: false,
    },
    {
      id: '3',
      name: '김서현',
      company: 'Tech Solutions',
      timestamp: '2주 전',
      initial: '김',
      isDeleted: true,
    },
  ] : [];

  const activeCards = dummySharedCards.filter(card => !card.isDeleted);
  const trashedCards = dummySharedCards.filter(card => card.isDeleted);
  const displayCards = activeTab === 'active' ? activeCards : trashedCards;

  const handleDelete = (cardId: string) => {
    console.log('Delete card:', cardId);
    // 실제로는 삭제 로직 구현
  };

  const handleRestore = (cardId: string) => {
    console.log('Restore card:', cardId);
    // 실제로는 복원 로직 구현
  };

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>명함 공유 목록</Text>
          <Text style={styles.headerSubtitle}>
            {cardOwnerName} - {cardCategory}
          </Text>
        </View>
        <View style={styles.headerButton} />
      </View>

      {/* 탭 */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'active' && [styles.activeTab, { borderBottomColor: primaryColor }],
          ]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'active' && [styles.activeTabText, { color: primaryColor }],
          ]}>
            공유 중
          </Text>
          <View style={[
            styles.badge,
            activeTab === 'active' && { backgroundColor: primaryColor },
          ]}>
            <Text style={styles.badgeText}>{activeCards.length}</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === 'trash' && [styles.activeTab, { borderBottomColor: '#EF4444' }],
          ]}
          onPress={() => setActiveTab('trash')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'trash' && [styles.activeTabText, { color: '#EF4444' }],
          ]}>
            휴지통
          </Text>
          <View style={[
            styles.badge,
            activeTab === 'trash' && { backgroundColor: '#EF4444' },
          ]}>
            <Text style={styles.badgeText}>{trashedCards.length}</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* 카드 목록 */}
      <ScrollView 
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      >
        {displayCards.map((card) => (
          <View key={card.id} style={styles.cardItem}>
            {/* 아바타 */}
            <View style={[
              styles.avatar,
              { backgroundColor: activeTab === 'active' ? primaryColor : '#6B7280' }
            ]}>
              <Text style={styles.avatarText}>{card.initial}</Text>
            </View>

            {/* 카드 정보 */}
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{card.name}</Text>
              <View style={styles.cardDetails}>
                <Feather name="briefcase" size={14} color="#8B8B9A" />
                <Text style={styles.cardCompany}>{card.company}</Text>
              </View>
            </View>

            {/* 시간 및 액션 */}
            <View style={styles.cardActions}>
              <View style={styles.timestampContainer}>
                <Feather name="clock" size={12} color="#6B7280" />
                <Text style={styles.timestamp}>{card.timestamp}</Text>
              </View>
              {activeTab === 'active' ? (
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(card.id)}
                >
                  <Feather name="trash-2" size={20} color="#EF4444" />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.restoreButton}
                  onPress={() => handleRestore(card.id)}
                >
                  <Feather name="rotate-ccw" size={20} color="#10B981" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}

        {displayCards.length === 0 && (
          <View style={styles.emptyContainer}>
            <Feather 
              name={activeTab === 'active' ? 'users' : 'trash-2'} 
              size={48} 
              color="#4B4B5E" 
            />
            <Text style={styles.emptyText}>
              {activeTab === 'active' ? '공유 중인 명함이 없습니다' : '휴지통이 비어있습니다'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* 하단 안내 */}
      <View style={styles.infoContainer}>
        <Feather name="info" size={16} color="#6366F1" />
        <Text style={styles.infoText}>
          공유 목록에서 삭제하면 상대방은 더 이상 이 명함 정보를 볼 수 없습니다.
          삭제된 항목은 30일간 휴지통에 보관됩니다.
        </Text>
      </View>
    </View>
  );
}
