import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { getCardScanResult, createCardScan } from '@/services/cardscan';
import { isSuccess } from '@/utils/http';
import { cardScannerStyles } from '@/styles/cardScanner.styles';
import type { CardScanResultResponse, CardScanStatus, CardScanRequest } from '@/types/cardscan';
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
 * - CameraView를 이용한 실제 명함 촬영 및 OCR 연동
 */
export function ScanModal({ purpose, accessToken, onScanComplete, onClose }: ScanModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<CardScanStatus>('PENDING');
  
  const cameraRef = useRef<CameraView>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // 권한 확인
  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  // 컴포넌트 언마운트 시 인터벌 정리
  useEffect(() => {
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, []);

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
          Alert.alert('스캔 실패', '명함을 인식하지 못했습니다. 다시 시도해주세요.');
          setScanning(false);
          setJobId(null);
        }
      } else {
        console.error('[ScanModal] ⚠️ 스캔 결과 조회 실패:', response.message);
        // 에러 상황에서도 계속 확인하거나 중단할 수 있음. 일단 계속 확인.
      }
    } catch (error) {
      console.error('[ScanModal] 💥 폴링 오류:', error);
      // 네트워크 등 일시적 오류일 수 있으므로 계속 시도 (필요시 횟수 제한)
    }
  };

  // 실제 카메라 촬영 및 업로드
  const handleCapture = async () => {
    if (!accessToken) {
      Alert.alert('오류', '로그인 정보가 없습니다.');
      return;
    }
    if (!cameraRef.current) return;

    try {
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        base64: false,
        skipProcessing: true, 
      });

      if (!photo) return;

      setScanning(true);
      setStatus('IN_PROGRESS');

      // FormData에 들어갈 파일 포맷
      const fileData = {
        uri: photo.uri,
        name: 'card.jpg',
        type: 'image/jpeg',
      };

      const scanReq: CardScanRequest = {
        image: fileData as any,
      };

      console.log('[ScanModal] 명함 이미지 업로드 시작...');
      const response = await createCardScan(accessToken, scanReq);
      console.log('[ScanModal] 업로드 완료, JobID:', response.jobId);

      setJobId(response.jobId);

      // 폴링 시작
      pollIntervalRef.current = setInterval(() => {
        pollScanResult(response.jobId);
      }, 1000);

    } catch (error) {
      console.error('[ScanModal] 촬영/업로드 오류:', error);
      Alert.alert('오류', '명함 촬영 또는 서버 전송 중 문제가 발생했습니다.');
      setScanning(false);
    }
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

  if (!permission) {
    // 권한 정보 로딩 중
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color="#ffffff" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ color: 'white', marginBottom: 20 }}>카메라 권한이 필요합니다.</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.scanButton}>
          <Text style={styles.scanButtonText}>권한 요청</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} style={{ marginTop: 20 }}>
          <Text style={{ color: 'white' }}>닫기</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const titleText = purpose === 'ADD_CARD' ? '내 명함 스캔' : '명함 스캔';
  const instructionText = purpose === 'ADD_CARD' 
    ? '내 명함을 프레임 안에 맞춰주세요'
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
        {/* 카메라 뷰 */}
        {!scanning && (
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            ref={cameraRef}
          />
        )}
        
        {/* 스캔 중일 때 화면 처리 (검은 화면 + 로딩) */}
        {scanning && (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
                {status === 'IN_PROGRESS' || status === 'PENDING' ? (
                     <>
                        <ActivityIndicator size="large" color="#3B82F6" />
                        <Text style={[styles.instruction, { marginTop: 12 }]}>명함 인식 및 분석 중...</Text>
                     </>
                ) : (
                    <Text style={styles.instruction}>{status}</Text>
                )}
            </View>
        )}

        {/* 가이드 프레임 (스캔 중이어도 보일 수 있음, 여기선 스캔 중엔 가림) */}
        {!scanning && (
            <>
                <View style={styles.frame}>
                  <View style={[styles.corner, styles.topLeft]} />
                  <View style={[styles.corner, styles.topRight]} />
                  <View style={[styles.corner, styles.bottomLeft]} />
                  <View style={[styles.corner, styles.bottomRight]} />
                </View>
                <Text style={styles.instruction}>{instructionText}</Text>
            </>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.scanButton, scanning && { opacity: 0.5 }]}
          onPress={handleCapture}
          disabled={scanning}
        >
          <Text style={styles.scanButtonText}>
            {scanning ? '처리 중...' : '촬영하기'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
