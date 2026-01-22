import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { SharedWithEntry } from '@/types';
import { sharedWithListStyles as styles } from '@/styles/sharedWithList.styles';

interface SharedWithListProps {
  cardName: string;
  sharedWith: SharedWithEntry[];
  onBack: () => void;
  onRemoveUser: (userId: string) => void;
  onRestoreUser: (userId: string) => void;
  onPermanentDelete: (userId: string) => void;
}

export function SharedWithList({
  cardName,
  sharedWith,
  onBack,
  onRemoveUser,
  onRestoreUser,
  onPermanentDelete,
}: SharedWithListProps) {
  const activeShares = sharedWith.filter(s => !s.deletedAt);
  const deletedShares = sharedWith.filter(s => s.deletedAt);

  return (
    <Modal visible={true} animationType="slide">
      <View style={[styles.container, { backgroundColor: '#111827' }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: '#FFFFFF' }]}>공유 목록</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: '#FFFFFF' }]}>{cardName}</Text>
          <Text style={[styles.shareCount, { color: '#9CA3AF' }]}>
            {activeShares.length}명에게 공유됨
          </Text>
        </View>

        <ScrollView style={styles.list}>
          {activeShares.length > 0 && (
            <View style={styles.section}>
              <Text style={[styles.sectionTitle, { color: '#9CA3AF' }]}>활성</Text>
              {activeShares.map((share) => (
                <View key={share.id} style={[styles.item, { backgroundColor: '#1F2937' }]}>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.userName, { color: '#FFFFFF' }]}>
                      {share.userName}
                    </Text>
                    <Text style={[styles.userCompany, { color: '#9CA3AF' }]}>
                      {share.userCompany}
                    </Text>
                    <Text style={[styles.sharedDate, { color: '#6B7280' }]}>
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
              <Text style={[styles.sectionTitle, { color: '#9CA3AF' }]}>삭제됨</Text>
              {deletedShares.map((share) => (
                <View key={share.id} style={[styles.item, { backgroundColor: '#1F2937', opacity: 0.6 }]}>
                  <View style={styles.itemInfo}>
                    <Text style={[styles.userName, { color: '#FFFFFF' }]}>
                      {share.userName}
                    </Text>
                    <Text style={[styles.userCompany, { color: '#9CA3AF' }]}>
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

