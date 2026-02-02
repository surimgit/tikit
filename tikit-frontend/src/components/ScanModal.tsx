import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getCardScanResult } from '@/services/cardscan';
import { isSuccess } from '@/utils/http';
import { cardScannerStyles } from '@/styles/cardScanner.styles';
import type { CardScanResultResponse, CardScanStatus } from '@/types/cardscan';
import type { ScanPurpose } from '@/app/state/app.types';

const styles = cardScannerStyles;

interface ScanModalProps {
  purpose: ScanPurpose;
  accessToken: string | null;
  onScanComplete: (card: CardScanResultResponse) => void;
  onClose: () => void;
}

/**
 * ScanModal: 단일 스캔 모달 컴포넌트
 * - CardScanner 패턴 사용
 * - services/cardscan 기반 API 호출
 * - 스캔 결과 폴링 로직 포함
 */
export function ScanModal({ purpose, accessToken, onScanComplete, onClose }: ScanModalProps) {
  const [scanning, setScanning] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<CardScanStatus>('PENDING');
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 스캔 결과 폴링
  const pollScanResult = async (pollJobId: string) => {
    if (!accessToken) {
      console.warn('[ScanModal] ⚠️ accessToken 없음');
      return;
    }

    try {
      const response = await getCardScanResult(accessToken, pollJobId);

      if (isSuccess(response)) {
        const data = response.data;
        setStatus(data.status);

        if (data.status === 'COMPLETED') {
          console.log('[ScanModal] ✅ 명함 스캔 완료:', data);
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
          onScanComplete(data);
        } else if (data.status === 'FAILED') {
          console.error('[ScanModal] ❌ 명함 스캔 실패');
          if (pollIntervalRef.current) {
            clearInterval(pollIntervalRef.current);
          }
          setScanning(false);
          setJobId(null);
        }
      } else {
        console.error('[ScanModal] ⚠️ 스캔 결과 조회 실패:', response.message);
        if (pollIntervalRef.current) {
          clearInterval(pollIntervalRef.current);
        }
        setScanning(false);
      }
    } catch (error) {
      console.error('[ScanModal] 💥 폴링 오류:', error);
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      setScanning(false);
    }
  };

  // 스캔 시뮬레이션 (실제로는 카메라/이미지에서 jobId를 받음)
  const handleSimulateScan = async () => {
    if (!accessToken) {
      console.error('[ScanModal] accessToken이 없습니다');
      return;
    }

    setScanning(true);
    setStatus('IN_PROGRESS');

    // 실제 구현: 카메라 또는 이미지 업로드에서 jobId를 받음
    // 여기서는 테스트용 jobId 시뮬레이션
    const mockJobId = `scan-${Date.now()}`;
    setJobId(mockJobId);

    // 폴링 시작 (1초 간격)
    pollIntervalRef.current = setInterval(() => {
      pollScanResult(mockJobId);
    }, 1000);

    // 5초 후 완료로 시뮬레이션 (테스트용)
    setTimeout(async () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }

      // 테스트용 완료 데이터
      const mockResult: CardScanResultResponse = {
        jobId: mockJobId,
        status: 'COMPLETED',
        name: '김영희',
        email: 'younghee@techstartup.com',
        phoneNumber: '010-1111-2222',
        organization: 'Tech Startup',
        position: 'CTO',
        occurredAt: new Date().toISOString(),
      };

      console.log('[ScanModal] ✅ 스캔 시뮬레이션 완료:', mockResult);
      setScanning(false);
      onScanComplete(mockResult);
    }, 5000);
  };

  const handleCancel = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }
    setScanning(false);
    setJobId(null);
    setStatus('PENDING');
    onClose();
  };

  const titleText = purpose === 'ADD_CARD' ? '내 명함 스캔' : '명함 스캔';
  const instructionText = purpose === 'ADD_CARD' 
    ? '내 명함을 스캔해주세요'
    : '명함을 프레임 안에 맞춰주세요';

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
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

        {scanning ? (
          <>
            <Text style={styles.instruction}>
              {status === 'IN_PROGRESS' ? '명함을 인식 중입니다...' : instructionText}
            </Text>
            {status === 'IN_PROGRESS' && (
              <View style={{ marginTop: 20, alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#3B82F6" />
                <Text style={[styles.instruction, { marginTop: 12 }]}>처리 중...</Text>
              </View>
            )}
          </>
        ) : (
          <Text style={styles.instruction}>{instructionText}</Text>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.scanButton,
            // scanning && styles.scanButtonDisabled
          ]}
          onPress={handleSimulateScan}
          disabled={scanning}
        >
          <Text style={styles.scanButtonText}>
            {scanning ? '처리 중...' : '스캔 시뮬레이션'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
