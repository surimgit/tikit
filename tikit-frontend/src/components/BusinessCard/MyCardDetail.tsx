import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { BusinessCard } from '@/types';
import { getCategoryDesign } from '@/utils/cardDesign';

interface MyCardDetailProps {
  card: Partial<BusinessCard>;
  onBack: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onViewSharedWith: () => void;
  onViewTimeline: () => void;
  onSetMainCard?: () => void;
}

export function MyCardDetail({
  card,
  onBack,
  onEdit,
  onDelete,
  onViewSharedWith,
  onViewTimeline,
  onSetMainCard,
}: MyCardDetailProps) {
  // 디자인 가져오기 (gradient[0] 또는 fallback color 사용)
  const design = getCategoryDesign(card?.designType || 'blue');
  const backgroundColor = (design.gradient && design.gradient[0]) || '#3B82F6';

  // 데이터 안전장치
  const sharedCount = card?.sharedWith?.filter(s => !s.deletedAt).length || 0;
  const historyCount = card?.history?.length || 0;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor }]} 
      contentContainerStyle={{ paddingBottom: 40 }}
    >
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            {/* 아이콘 대신 텍스트로 임시 대체 (아이콘 라이브러리 에러 방지) */}
            <Text style={styles.backText}>←</Text>
          </TouchableOpacity>
          
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={onEdit} style={styles.editButton}>
              <Text style={styles.editText}>수정</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onDelete} style={[styles.editButton, styles.deleteButton]}>
              <Text style={styles.editText}>삭제</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.cardSection}>
          <Text style={styles.name}>{card?.name || '이름 없음'}</Text>
          <Text style={styles.position}>{card?.position || '직책 없음'}</Text>
          <Text style={styles.company}>{card?.company || '회사 정보 없음'}</Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity style={styles.actionButton} onPress={onViewSharedWith}>
            <Text style={styles.actionIcon}>👥</Text>
            <View>
                <Text style={styles.actionText}>공유됨</Text>
                <Text style={styles.actionCount}>{sharedCount}명</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionButton} onPress={onViewTimeline}>
            <Text style={styles.actionIcon}>📅</Text>
            <View>
                <Text style={styles.actionText}>변경 이력</Text>
                <Text style={styles.actionCount}>{historyCount}건</Text>
            </View>
          </TouchableOpacity>
        </View>

        {onSetMainCard && (
          <TouchableOpacity 
            style={[styles.actionButton, styles.mainCardButton]}
            onPress={onSetMainCard}
          >
            <Text style={styles.actionIcon}>{card?.isMainCard ? '⭐' : '☆'}</Text>
            <Text style={[styles.actionText, { flex: 1 }]}>
                {card?.isMainCard ? '메인 명함 (설정됨)' : '메인 명함으로 설정'}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    );
}

// 스타일을 파일 내부로 가져왔습니다 (에러 방지용)
const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingTop: Platform.OS === 'ios' ? 60 : 20, // 상태바 여백
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8, // RN 0.71 이상 (이하면 marginLeft로 대체 필요)
  },
  backButton: {
    padding: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
  },
  backText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 8,
  },
  deleteButton: {
    backgroundColor: '#EF4444',
  },
  editText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 14,
  },
  cardSection: {
    padding: 24,
    marginTop: 20,
    marginBottom: 40,
  },
  name: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 8,
  },
  position: {
    fontSize: 18,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: 4,
  },
  company: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.7)',
  },
  actions: {
    paddingHorizontal: 16,
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 16,
    borderRadius: 16,
    gap: 16,
  },
  actionIcon: {
    fontSize: 24,
  },
  actionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  actionCount: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  mainCardButton: {
    marginHorizontal: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.3)',
    backgroundColor: 'transparent',
  }
});