import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Modal } from 'react-native';
import { BusinessCard } from '../types';

interface MatchConfirmationProps {
  matchedCard: BusinessCard | null;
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
            <Text style={styles.name}>{matchedCard.name}</Text>
            <Text style={styles.position}>{matchedCard.position}</Text>
            <Text style={styles.company}>{matchedCard.company}</Text>
            
            {matchedCard.email && (
              <Text style={styles.info}>📧 {matchedCard.email}</Text>
            )}
            {matchedCard.phone && (
              <Text style={styles.info}>📱 {matchedCard.phone}</Text>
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: '#1F2937',
    borderRadius: 24,
    padding: 24,
    gap: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#374151',
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  position: {
    fontSize: 16,
    color: '#D1D5DB',
  },
  company: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  info: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 8,
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#374151',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  rejectButtonText: {
    color: '#9CA3AF',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    flex: 1,
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
