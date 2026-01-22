import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Alert } from 'react-native';
import { BusinessCard } from '@/types';
import { cardScannerStyles } from '@/styles/cardScanner.styles';

const styles = cardScannerStyles;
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
      designType: 'purple',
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

