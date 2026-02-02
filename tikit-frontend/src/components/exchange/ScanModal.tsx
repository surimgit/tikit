import React, { useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BusinessCard } from '@/types';
import { ScanPurpose } from '@/app/state/app.types';
import { cardScannerStyles } from '@/styles/screens/cardScanner.styles';

const styles = cardScannerStyles;

interface ScanModalProps {
  purpose: ScanPurpose;
  onScanComplete: (card: Partial<BusinessCard>) => void;
  onClose: () => void;
}

/**
 * ScanModal: 단일 스캔 모달 컴포넌트
 * - UI와 스캔 로직만 담당
 * - 결과 처리 로직 없음 (AppModals에서 관리)
 * - purpose에 따라 UI 텍스트만 다를 수 있음
 */
export function ScanModal({ purpose, onScanComplete, onClose }: ScanModalProps) {
  const [isScanning, setIsScanning] = useState(true);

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

  const titleText = purpose === 'ADD_CARD' ? '내 명함 스캔' : '명함 스캔';
  const instructionText = purpose === 'ADD_CARD' 
    ? '내 명함을 스캔해주세요'
    : '명함을 프레임 안에 맞춰주세요';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{titleText}</Text>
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
          {isScanning ? instructionText : '스캔 중...'}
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
  );
}
