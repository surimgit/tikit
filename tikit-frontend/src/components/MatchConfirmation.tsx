import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { matchConfirmationStyles as styles } from '@/styles/components/exchange/matchConfirmation.styles';
import type { MyCardSummary } from '@/types/mycard';

interface MatchConfirmationProps {
  matchedCard: MyCardSummary | null;
  onConfirm: () => void;
  onReject: () => void;
}

export function MatchConfirmation({ matchedCard, onConfirm, onReject }: MatchConfirmationProps) {
  if (!matchedCard) return null;

  return (
    <Modal visible={true} transparent animationType="fade">
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>명함을 받으시겠습니까?</Text>
          
          <View style={styles.card}>
            <Text style={styles.name}>{matchedCard.nickname}</Text>
            <Text style={styles.position}>{matchedCard.position}</Text>
            <Text style={styles.company}>{matchedCard.organization}</Text>
            
            {matchedCard.cardEmail && (
              <Text style={styles.info}>📧 {matchedCard.cardEmail}</Text>
            )}
            {matchedCard.personPhone && (
              <Text style={styles.info}>📱 {matchedCard.personPhone}</Text>
            )}
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.rejectButton} onPress={onReject}>
              <Text style={styles.rejectButtonText}>✕ 거절</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
              <Text style={styles.confirmButtonText}>✓ 수락</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

