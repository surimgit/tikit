import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';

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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1B2E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingTop: 20,
    backgroundColor: '#1C1B2E',
  },
  headerButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextContainer: {
    flex: 1,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 13,
    color: '#8B8B9A',
  },
  tabContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#2D2833',
    paddingHorizontal: 20,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomWidth: 2,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  activeTabText: {
    fontWeight: '700',
  },
  badge: {
    backgroundColor: '#4B4B5E',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
    minWidth: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  cardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#252438',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardInfo: {
    flex: 1,
    gap: 6,
  },
  cardName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cardDetails: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cardCompany: {
    fontSize: 13,
    color: '#8B8B9A',
  },
  cardActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  timestampContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timestamp: {
    fontSize: 12,
    color: '#6B7280',
  },
  deleteButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2D1F1F',
    borderRadius: 8,
  },
  restoreButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1F2D24',
    borderRadius: 8,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    color: '#6B7280',
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#1F2937',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    color: '#9CA3AF',
    lineHeight: 18,
  },
});
