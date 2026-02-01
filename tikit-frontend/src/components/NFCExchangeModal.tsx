import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BusinessCard } from '@/types';

interface NFCExchangeModalProps {
  session: any;
  partnerCard: Partial<BusinessCard>;
  onComplete: () => Promise<void> | void;
  onCancel: () => void;
}

export const NFCExchangeModal: React.FC<NFCExchangeModalProps> = ({ session, partnerCard, onComplete, onCancel }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>NFC 교환 (모의)</Text>
      <Text style={styles.text}>세션 ID: {String(session?.id || session || 'N/A')}</Text>
      <Text style={styles.text}>파트너: {partnerCard?.name || '알 수 없음'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={() => { onComplete && onComplete(); }}>
          <Text style={styles.buttonText}>교환 완료</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.cancel]} onPress={onCancel}>
          <Text style={styles.buttonText}>취소</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 24,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 4,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  text: { fontSize: 14, color: '#333', marginBottom: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  button: { flex: 1, padding: 12, backgroundColor: '#007AFF', borderRadius: 8, alignItems: 'center', marginRight: 8 },
  cancel: { backgroundColor: '#999', marginRight: 0 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
