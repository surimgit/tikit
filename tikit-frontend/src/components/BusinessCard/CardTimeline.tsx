import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Modal } from 'react-native';
import { CardHistoryEntry } from '@/types';
import { cardTimelineStyles } from '@/styles/cardTimeline.styles';

const styles = cardTimelineStyles;
interface CardTimelineProps {
  cardName: string;
  history: CardHistoryEntry[];
  onBack: () => void;
}

export function CardTimeline({
  cardName,
  history,
  onBack,
}: CardTimelineProps) {

  return (
    <Modal visible={true} animationType="slide">
      <View style={[styles.container, { backgroundColor: '#111827' }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 뒤로</Text>
          </TouchableOpacity>
          <Text style={[styles.title, { color: '#FFFFFF' }]}>변경 이력</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, { color: '#FFFFFF' }]}>{cardName}</Text>
          <Text style={[styles.historyCount, { color: '#9CA3AF' }]}>
            {history.length}개의 변경 기록
          </Text>
        </View>

        <ScrollView style={styles.timeline}>
          {history.map((entry, index) => (
            <View key={entry.id} style={styles.timelineItem}>
              <View style={styles.timelineDot} />
              {index < history.length - 1 && <View style={styles.timelineLine} />}
              
              <View style={[styles.entryCard, { backgroundColor: '#1F2937' }]}>
                <Text style={[styles.entryDate, { color: '#9CA3AF' }]}>
                  {formatDate(entry.timestamp)}
                </Text>
                
                {entry.changes.map((change, idx) => (
                  <View key={idx} style={styles.change}>
                    <Text style={[styles.changeField, { color: '#3B82F6' }]}>
                      {change.field}
                    </Text>
                    {change.oldValue && (
                      <Text style={[styles.oldValue, { color: '#9CA3AF' }]}>
                        {change.oldValue}
                      </Text>
                    )}
                    <Text style={[styles.arrow, { color: '#6B7280' }]}>↓</Text>
                    <Text style={[styles.newValue, { color: '#FFFFFF' }]}>
                      {change.newValue}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

function formatDate(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `${minutes}분 전`;
  if (hours < 24) return `${hours}시간 전`;
  if (days < 7) return `${days}일 전`;
  return date.toLocaleDateString('ko-KR');
}

