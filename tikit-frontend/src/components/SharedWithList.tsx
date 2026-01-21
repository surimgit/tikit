import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import { SharedWithEntry } from '../types';

interface SharedWithListProps {
  cardName: string;
  sharedWith: SharedWithEntry[];
  onBack: () => void;
  onRemoveUser: (userId: string) => void;
  onRestoreUser: (userId: string) => void;
  onPermanentDelete: (userId: string) => void;
  theme?: 'dark' | 'light' | 'otaku';
}

export function SharedWithList({
  cardName,
  sharedWith,
  onBack,
  onRemoveUser,
  onRestoreUser,
  onPermanentDelete,
  theme = 'dark',
}: SharedWithListProps) {
  const activeShares = sharedWith.filter(s => !s.deletedAt);
  const deletedShares = sharedWith.filter(s => s.deletedAt);
  const isDark = theme === 'dark';

  return (
    <Modal visible={true} animationType="slide">
      <View style={[styles.container, { backgroundColor: isDark ? '#111827' : '#F9FAFB' }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: isDark ? '#FFFFFF' : '#111827' }]}>공유 목록</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: isDark ? '#FFFFFF' : '#111827' }]}>{cardName}</Text>
          <Text style={[styles.shareCount, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
            {activeShares.length}명에게 공유됨
          </Text>
        </View>

        <ScrollView style={styles.list}>
          {activeShares.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>활성</Text>
              {activeShares.map((share) => (
                <View key={share.id} style={[styles.item, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF' }]}>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.userName, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                      {share.userName}
                    </Text>
                    <Text style={[styles.userCompany, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                      {share.userCompany}
                    </Text>
                    <Text style={[styles.sharedDate, { color: isDark ? '#6B7280' : '#9CA3AF' }]}>
                      {formatDate(share.sharedAt)}
                    </Text>
                  </View>
                  <TouchableOpacity onPress={() => onRemoveUser(share.userId)} style={styles.removeButton}>
                    <Text style={styles.removeText}>🗑️</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {deletedShares.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>삭제됨</Text>
              {deletedShares.map((share) => (
                <View key={share.id} style={[styles.item, { backgroundColor: isDark ? '#1F2937' : '#FFFFFF', opacity: 0.6 }]}>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.userName, { color: isDark ? '#FFFFFF' : '#111827' }]}>
                      {share.userName}
                    </Text>
                    <Text style={[styles.userCompany, { color: isDark ? '#9CA3AF' : '#6B7280' }]}>
                      {share.userCompany}
                    </Text>
                  </View>
                  <View style={styles.deletedActions}>
                    <TouchableOpacity onPress={() => onRestoreUser(share.userId)} style={styles.restoreButton}>
                      <Text>↻</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => onPermanentDelete(share.userId)} style={styles.deleteButton}>
                      <Text>✕</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
}

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return '오늘';
  if (days === 1) return '어제';
  if (days < 7) return `${days}일 전`;
  return date.toLocaleDateString('ko-KR');
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: { padding: 8 },
  backText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold' },
  cardInfo: {
    padding: 20,
    gap: 4,
  },
  cardName: { fontSize: 20, fontWeight: '600' },
  shareCount: { fontSize: 14 },
  list: { flex: 1, paddingHorizontal: 20 },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  itemInfo: {
    flex: 1,
    gap: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  userCompany: {
    fontSize: 14,
  },
  sharedDate: {
    fontSize: 12,
    marginTop: 4,
  },
  removeButton: {
    padding: 8,
  },
  removeText: {
    fontSize: 20,
  },
  deletedActions: {
    flexDirection: 'row',
    gap: 8,
  },
  restoreButton: {
    padding: 8,
  },
  deleteButton: {
    padding: 8,
  },
});
