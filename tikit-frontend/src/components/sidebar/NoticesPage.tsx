import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  StatusBar,
} from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Notice {
  id: string;
  type: 'update' | 'feature' | 'maintenance' | 'security';
  title: string;
  content: string;
  date: Date;
  isNew: boolean;
}

interface NoticesPageProps {
  onBack: () => void;
}

const mockNotices: Notice[] = [
  {
    id: '1',
    type: 'feature',
    title: '🎉 명함 스캔 AI 기능 업데이트',
    content: 'OCR 인식률이 95%로 향상되었습니다. 이제 더욱 정확하게 명함을 스캔할 수 있습니다.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 1),
    isNew: true,
  },
  {
    id: '2',
    type: 'update',
    title: '출입증 모드 정식 출시',
    content: 'NFC 태깅을 통한 출입증 기능이 추가되었습니다. 회사 출입증으로 TIKIT을 활용해보세요!',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3),
    isNew: true,
  },
  {
    id: '3',
    type: 'security',
    title: '보안 강화 업데이트',
    content: '사용자 데이터 암호화 방식이 개선되어 더욱 안전하게 명함을 관리할 수 있습니다.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5),
    isNew: false,
  },
  {
    id: '4',
    type: 'feature',
    title: '다크모드 & 씹덕모드 추가',
    content: '3가지 테마(라이트, 다크, 씹덕)를 선택할 수 있습니다. 내 스타일대로 TIKIT을 꾸며보세요!',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7),
    isNew: false,
  },
  {
    id: '5',
    type: 'update',
    title: '멀티 페르소나 명함 시스템',
    content: '학교/직장/동아리/게임 등 각 소속별로 다른 명함을 만들 수 있는 기능이 추가되었습니다.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14),
    isNew: false,
  },
  {
    id: '6',
    type: 'maintenance',
    title: '서버 점검 안내 (완료)',
    content: '2026년 1월 15일 새벽 2시~4시 서버 점검이 진행되었습니다. 더 나은 서비스를 위해 노력하겠습니다.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 21),
    isNew: false,
  },
  {
    id: '7',
    type: 'feature',
    title: '음성 메모 기능 출시',
    content: '명함 교환 시 음성 메모를 남겨 상대방을 더 쉽게 기억할 수 있습니다.',
    date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30),
    isNew: false,
  },
];

export function NoticesPage({ onBack }: NoticesPageProps) {
  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  const getNoticeIconName = (type: Notice['type']) => {
    switch (type) {
      case 'feature':
        return 'sparkles';
      case 'update':
        return 'megaphone';
      case 'security':
        return 'shield-checkmark';
      case 'maintenance':
        return 'flash';
      default:
        return 'information-circle';
    }
  };

  const getNoticeGradientColors = (type: Notice['type']) => {
    switch (type) {
      case 'feature':
        return ['#9333EA', '#A855F7']; // Purple
      case 'update':
        return ['#2563EB', '#3B82F6']; // Blue
      case 'security':
        return ['#059669', '#10B981']; // Emerald
      case 'maintenance':
        return ['#EA580C', '#F97316']; // Orange
      default:
        return ['#4B5563', '#6B7280']; // Gray
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diffInDays = Math.floor(
      (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffInDays === 0) return '오늘';
    if (diffInDays === 1) return '어제';
    if (diffInDays < 7) return `${diffInDays}일 전`;
    if (diffInDays < 30) return `${Math.floor(diffInDays / 7)}주 전`;
    return `${Math.floor(diffInDays / 30)}개월 전`;
  };

  // --- 상세 공지사항 화면 (Modal) ---
  const renderDetailModal = () => (
    <Modal
      visible={!!selectedNotice}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => setSelectedNotice(null)}
    >
      <SafeAreaView style={styles.modalContainer}>
        {selectedNotice && (
          <View style={{ flex: 1 }}>
            {/* 헤더 */}
            <View style={styles.modalHeader}>
              <TouchableOpacity
                onPress={() => setSelectedNotice(null)}
                style={styles.backButton}
              >
                <Feather name="chevron-down" size={24} color="#9CA3AF" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>공지사항 상세</Text>
              <View style={{ width: 40 }} />
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              {/* 아이콘 */}
              <LinearGradient
                colors={getNoticeGradientColors(selectedNotice.type)}
                style={styles.detailIconBox}
              >
                <Ionicons
                  name={getNoticeIconName(selectedNotice.type) as any}
                  size={32}
                  color="white"
                />
              </LinearGradient>

              {/* 제목 */}
              <Text style={styles.detailTitle}>{selectedNotice.title}</Text>

              {/* 날짜 */}
              <Text style={styles.detailDate}>{formatDate(selectedNotice.date)}</Text>

              {/* 내용 */}
              <Text style={styles.detailText}>{selectedNotice.content}</Text>
            </ScrollView>
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );

  // --- 메인 공지사항 목록 화면 ---
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#111827" />

      {/* 헤더 */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Feather name="chevron-left" size={24} color="#9CA3AF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>공지사항</Text>
        <View style={{ width: 40 }} />
      </View>

      {/* 리스트 */}
      <ScrollView style={styles.content}>
        <View style={styles.listContainer}>
          {mockNotices.map((notice) => (
            <TouchableOpacity
              key={notice.id}
              onPress={() => setSelectedNotice(notice)}
              style={styles.card}
              activeOpacity={0.7}
            >
              <View style={styles.cardInner}>
                {/* 아이콘 */}
                <LinearGradient
                  colors={getNoticeGradientColors(notice.type)}
                  style={styles.iconBox}
                >
                  <Ionicons
                    name={getNoticeIconName(notice.type) as any}
                    size={20}
                    color="white"
                  />
                </LinearGradient>

                {/* 내용 */}
                <View style={styles.cardContent}>
                  <View style={styles.cardHeaderRow}>
                    <Text style={styles.cardTitle} numberOfLines={1}>
                      {notice.title}
                    </Text>
                    {notice.isNew && (
                      <View style={styles.newBadge}>
                        <Text style={styles.newBadgeText}>NEW</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.cardDesc} numberOfLines={2}>
                    {notice.content}
                  </Text>
                  <Text style={styles.cardDate}>{formatDate(notice.date)}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* 상세 모달 렌더링 */}
      {renderDetailModal()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827', // Gray-900
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    backgroundColor: '#111827',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
  },
  listContainer: {
    padding: 16,
    gap: 12,
  },
  card: {
    width: '100%',
    backgroundColor: '#1F2937',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#374151',
    marginBottom: 8,
  },
  cardInner: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  cardContent: {
    flex: 1,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
    gap: 8,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    flex: 1,
  },
  newBadge: {
    backgroundColor: '#DC2626', // Red-600
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
  },
  newBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  cardDesc: {
    fontSize: 14,
    color: '#9CA3AF', // Gray-400
    marginBottom: 8,
    lineHeight: 20,
  },
  cardDate: {
    fontSize: 12,
    color: '#6B7280', // Gray-500
  },

  // 모달 스타일
  modalContainer: {
    flex: 1,
    backgroundColor: '#111827',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  modalContent: {
    padding: 24,
  },
  detailIconBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  detailTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  detailDate: {
    fontSize: 14,
    color: '#9CA3AF',
    marginBottom: 24,
  },
  detailText: {
    fontSize: 16,
    color: '#D1D5DB', // Gray-300
    lineHeight: 26,
  },
});