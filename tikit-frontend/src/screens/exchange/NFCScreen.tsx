import React from 'react';
import { Modal, View, Text, Button, StyleSheet } from 'react-native';

interface NFCScreenProps {
  visible: boolean;
  onClose: () => void;
  step: string;
  partnerCard?: any;
  onComplete: () => void;
}

export function NFCScreen({ visible, onClose, step, partnerCard, onComplete }: NFCScreenProps) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <Text style={styles.title}>NFC 교환</Text>
        <Text style={styles.step}>현재 단계: {step}</Text>
        {partnerCard && <Text style={styles.partnerCard}>파트너 카드: {partnerCard.name}</Text>}
        <Button title="완료" onPress={onComplete} />
        <Button title="닫기" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: 'white',
  },
  step: {
    fontSize: 16,
    marginBottom: 10,
    color: 'white',
  },
  partnerCard: {
    fontSize: 16,
    marginBottom: 20,
    color: 'white',
  },
});