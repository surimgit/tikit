import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { BusinessCard } from '@/types';
import { cardScannerStyles } from '@/styles/cardScanner.styles';
import { scanCard } from '@/api/exchange';

const styles = cardScannerStyles;

interface CardScannerProps {
  onScanComplete: (card: Partial<BusinessCard>, source?: string) => void;
  onClose: () => void;
  accessToken?: string;
}

export function CardScanner({ onScanComplete, onClose, accessToken }: CardScannerProps) {
  const [facing, setFacing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission, requestPermission]);

  const handleTakePicture = async () => {
    if (!cameraRef.current || isProcessing || !accessToken) return;

    try {
      setIsProcessing(true);

      // 이미지 크기를 줄여서 요청 크기 감소
      const photo = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.5,  // 품질을 0.8에서 0.5로 감소
        width: 800,    // 너비 제한
        height: 600,   // 높이 제한
      });

      if (!photo || !photo.base64) {
        Alert.alert('오류', '사진 촬영에 실패했습니다.');
        setIsProcessing(false);
        return;
      }

      // base64 데이터를 data URI로 변환
      const imageUri = `data:image/jpeg;base64,${photo.base64}`;

      // 명함 스캔 API 호출
      const scanResponse = await scanCard(imageUri, accessToken);
      
      // 스캔 완료 - 비동기식 처리 시작
      Alert.alert(
        '스캔 시작',
        `명함 스캔이 시작되었습니다.\n처리 완료 후 알람이 발송됩니다.`,
        [
          {
            text: '확인',
            onPress: () => {
              setIsProcessing(false);
              onClose();
            },
          },
        ]
      );

      console.log('[명함스캔] Job ID:', scanResponse.jobId);
      console.log('[명함스캔] Status:', scanResponse.status);

    } catch (error) {
      console.error('사진 촬영 오류:', error);
      Alert.alert('오류', error instanceof Error ? error.message : '사진 촬영 중 오류가 발생했습니다.');
      setIsProcessing(false);
    }
  };

  if (!permission?.granted) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
          </TouchableOpacity>
          <Text style={styles.title}>명함 스캔</Text>
          <View style={{ width: 40 }} />
        </View>

        <View style={[styles.scanArea, { justifyContent: 'center', alignItems: 'center' }]}>
          <Text style={styles.instruction}>카메라 권한이 필요합니다</Text>
          <TouchableOpacity
            style={styles.scanButton}
            onPress={() => requestPermission()}
          >
            <Text style={styles.scanButtonText}>권한 요청</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>명함 스캔</Text>
        <View style={{ width: 40 }} />
      </View>

      <CameraView
        style={styles.scanArea}
        facing={facing}
        ref={cameraRef}
      >
        <View style={styles.frame}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
        </View>

        <Text style={styles.instruction}>
          명함을 프레임 안에 맞춰주세요
        </Text>
      </CameraView>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.scanButton, isProcessing && { opacity: 0.6 }]}
          onPress={handleTakePicture}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.scanButtonText}>사진 촬영</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

