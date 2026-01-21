import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Alert } from 'react-native';
import { BusinessCard } from '../types';

interface CardScannerProps {
  onScanComplete: (card: Partial<BusinessCard>) => void;
  onClose: () => void;
}

export function CardScanner({ onScanComplete, onClose }: CardScannerProps) {
  const [isScanning, setIsScanning] = useState(true); // 명함 스캐닝 중 여부

  const handleSimulateScan = () => {
    const mockCard: Partial<BusinessCard> = {
      name: '김영희',
      company: 'Tech Startup',
      position: 'CTO',
      email: 'younghee@techstartup.com',
      phone: '010-1111-2222',
      category: 'work',
    };

    setIsScanning(false);
    setTimeout(() => {
      onScanComplete(mockCard);
    }, 500);
  };

  return (
    <Modal visible={true} animationType="slide">
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>명함 스캔</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={styles.scanArea}>
          <View style={styles.frame}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>

          <Text style={styles.instruction}>
            {isScanning ? '명함을 프레임 안에 맞춰주세요' : '스캔 중...'}
          </Text>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={handleSimulateScan}
            disabled={!isScanning}
          >
            <Text style={styles.scanButtonText}>
              {isScanning ? '스캔 시뮬레이션' : '처리 중...'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60,
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeText: { color: '#FFFFFF', fontSize: 24 },
  title: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  scanArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  frame: {
    width: 300,
    height: 180,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#3B82F6',
    borderWidth: 3,
  },
  topLeft: { top: 0, left: 0, borderRightWidth: 0, borderBottomWidth: 0 },
  topRight: { top: 0, right: 0, borderLeftWidth: 0, borderBottomWidth: 0 },
  bottomLeft: { bottom: 0, left: 0, borderRightWidth: 0, borderTopWidth: 0 },
  bottomRight: { bottom: 0, right: 0, borderLeftWidth: 0, borderTopWidth: 0 },
  instruction: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 40,
    textAlign: 'center',
  },
  actions: {
    padding: 20,
    paddingBottom: 40,
  },
  scanButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
