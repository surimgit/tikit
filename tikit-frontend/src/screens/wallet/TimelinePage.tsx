import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface TimelineChange {
  field: string;
  oldValue: string;
  newValue: string;
}

interface TimelineItem {
  id: string;
  title: string;
  timestamp: string;
  date: string;
  changes: TimelineChange[];
  cardSnapshot?: {
    name: string;
    position: string;
    company: string;
    email: string;
    phone: string;
  };
}

interface TimelinePageProps {
  cardOwnerName: string;
  cardCategory: string;
  primaryColor?: string;
  gradientColors?: string[];
  onBack: () => void;
}

export function TimelinePage({ 
  cardOwnerName, 
  cardCategory, 
  primaryColor = '#6366F1',
  gradientColors = ['#6366F1', '#8B5CF6'],
  onBack 
}: TimelinePageProps) {
  // 더미 데이터
  const dummyTimeline: TimelineItem[] = __DEV__ ? [
    {
      id: '1',
      title: '최신 버전',
      timestamp: '2일 전',
      date: '2026.01.31 00:18',
      changes: [
        { field: '직책/학년', oldValue: '사니어 PM', newValue: '프로덕트 매니저' },
      ],
      cardSnapshot: {
        name: '홍길동',
        position: '프로덕트 매니저',
        company: 'Smart Connect',
        email: 'hong@smartconnect.com',
        phone: '010-1234-5678',
      },
    },
    {
      id: '2',
      title: '버전 업데이트',
      timestamp: '1주 전',
      date: '2026.01.26 00:18',
      changes: [
        { field: '이메일', oldValue: 'hong.gildong@company.com', newValue: 'hong@smartconnect.com' },
        { field: '회사/학교', oldValue: 'Old Company', newValue: 'Smart Connect' },
      ],
    },
    {
      id: '3',
      title: '초기 생성',
      timestamp: '2주 전',
      date: '2026.01.18 14:30',
      changes: [
        { field: '명함 생성', oldValue: '', newValue: '명함이 생성되었습니다' },
      ],
    },
  ] : [];

  return (
    <View style={styles.container}>
      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.headerButton}>
          <Feather name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>명함 타임라인</Text>
          <Text style={styles.headerSubtitle}>
            {cardOwnerName} - {cardCategory}
          </Text>
        </View>
        <View style={styles.headerRight}>
          <Feather name="clock" size={20} color={primaryColor} />
          <Text style={[styles.timelineCount, { color: primaryColor }]}>
            {dummyTimeline.length}
          </Text>
        </View>
      </View>

      {/* 타임라인 목록 */}
      <ScrollView 
        style={styles.listContainer}
        showsVerticalScrollIndicator={false}
      >
        {dummyTimeline.map((item, index) => (
          <View key={item.id} style={styles.timelineItem}>
            {/* 왼쪽 타임라인 인디케이터 */}
            <View style={styles.timelineIndicator}>
              <View style={[styles.dot, { backgroundColor: primaryColor }]} />
              {index < dummyTimeline.length - 1 && (
                <View style={styles.line} />
              )}
            </View>

            {/* 오른쪽 콘텐츠 */}
            <View style={styles.timelineContent}>
              {/* 제목 및 시간 */}
              <View style={styles.timelineHeader}>
                <View style={styles.titleRow}>
                  <Feather name="edit-3" size={16} color={primaryColor} />
                  <Text style={styles.timelineTitle}>{item.title}</Text>
                </View>
                <Text style={styles.timestamp}>{item.timestamp}</Text>
              </View>

              {/* 날짜 */}
              <Text style={styles.dateText}>{item.date}</Text>

              {/* 변경 내역 */}
              <View style={styles.changesContainer}>
                <Text style={styles.changesLabel}>변경 내역:</Text>
                {item.changes.map((change, idx) => (
                  <View key={idx} style={styles.changeItem}>
                    <Text style={[styles.changeField, { color: primaryColor }]}>
                      {change.field}
                    </Text>
                    {change.oldValue && (
                      <View style={styles.changeValue}>
                        <Text style={styles.changePrefix}>-</Text>
                        <Text style={styles.oldValue}>{change.oldValue}</Text>
                      </View>
                    )}
                    {change.newValue && (
                      <View style={styles.changeValue}>
                        <Text style={styles.changePrefix}>+</Text>
                        <Text style={styles.newValue}>{change.newValue}</Text>
                      </View>
                    )}
                  </View>
                ))}
              </View>

              {/* 명함 스냅샷 (있는 경우) */}
              {item.cardSnapshot && (
                <LinearGradient
                  colors={gradientColors}
                  style={styles.cardSnapshot}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <Text style={styles.snapshotName}>{item.cardSnapshot.name}</Text>
                  <Text style={styles.snapshotPosition}>{item.cardSnapshot.position}</Text>
                  <Text style={styles.snapshotCompany}>{item.cardSnapshot.company}</Text>
                  <View style={styles.snapshotDivider} />
                  <Text style={styles.snapshotContact}>{item.cardSnapshot.email}</Text>
                  <Text style={styles.snapshotContact}>{item.cardSnapshot.phone}</Text>
                </LinearGradient>
              )}
            </View>
          </View>
        ))}
      </ScrollView>

      {/* 하단 안내 */}
      <View style={styles.infoContainer}>
        <Feather name="info" size={16} color="#6366F1" />
        <Text style={styles.infoText}>
          명함 정보를 수정할 때마다 변경 이력이 자동으로 기록됩니다.
          최신 버전부터 과거 순으로 확인할 수 있습니다.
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    width: 40,
    justifyContent: 'flex-end',
  },
  timelineCount: {
    fontSize: 16,
    fontWeight: '700',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineIndicator: {
    alignItems: 'center',
    marginRight: 16,
    width: 24,
  },
  dot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 3,
    borderColor: '#1C1B2E',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#2D2833',
    marginTop: 4,
  },
  timelineContent: {
    flex: 1,
    backgroundColor: '#252438',
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  timestamp: {
    fontSize: 12,
    color: '#6B7280',
  },
  dateText: {
    fontSize: 13,
    color: '#8B8B9A',
  },
  changesContainer: {
    gap: 8,
  },
  changesLabel: {
    fontSize: 13,
    color: '#8B8B9A',
    marginBottom: 4,
  },
  changeItem: {
    gap: 6,
  },
  changeField: {
    fontSize: 14,
    fontWeight: '600',
  },
  changeValue: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 12,
  },
  changePrefix: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8B8B9A',
  },
  oldValue: {
    fontSize: 14,
    color: '#EF4444',
    textDecorationLine: 'line-through',
    flex: 1,
  },
  newValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
    flex: 1,
  },
  cardSnapshot: {
    borderRadius: 12,
    padding: 16,
    gap: 4,
    marginTop: 8,
  },
  snapshotName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  snapshotPosition: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.95)',
  },
  snapshotCompany: {
    fontSize: 13,
    fontWeight: '400',
    color: 'rgba(255,255,255,0.85)',
  },
  snapshotDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginVertical: 8,
  },
  snapshotContact: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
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
