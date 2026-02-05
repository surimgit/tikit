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
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <Text style={styles.title}>명함을 받으시겠습니까?</Text>
          <Text style={styles.subtitle}>상대방과 명함을 교환합니다</Text>

          <View style={styles.userItem}>
            <View style={styles.profileCircle}>
              <Text style={styles.profileInitial}>
                {matchedCard.nickname ? matchedCard.nickname.charAt(0) : '?'}
              </Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{matchedCard.nickname}</Text>
              <Text style={styles.userPosition}>{matchedCard.position}</Text>
              <Text style={styles.userCompany}>{matchedCard.organization}</Text>
            </View>
          </View>

          <View style={styles.contactInfo}>
            <Text style={styles.contactLabel}>연락처 정보</Text>
            {matchedCard.cardEmail && (
              <View style={styles.contactRow}>
                <Text style={{ marginRight: 8 }}>📧</Text>
                <Text style={styles.contactText}>{matchedCard.cardEmail}</Text>
              </View>
            )}
            {matchedCard.personPhone && (
              <View style={styles.contactRow}>
                <Text style={{ marginRight: 8 }}>📱</Text>
                <Text style={styles.contactText}>{matchedCard.personPhone}</Text>
              </View>
            )}
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity style={styles.cancelButton} onPress={onReject}>
              <Text style={styles.cancelText}>거절</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.confirmButton} onPress={onConfirm}>
              <View style={styles.gradientButton}>
                <View style={{ backgroundColor: '#8B5CF6', position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
                <Text style={styles.confirmText}>수락</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

