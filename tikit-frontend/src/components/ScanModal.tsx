import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { CameraView, useCameraPermissions, CameraType, FlashMode } from 'expo-camera';
import { WalletCardSummary } from '@/types/wallet';
import { ScanPurpose } from '@/app/state/app.types';
import { cardScannerStyles } from '@/styles/cardScanner.styles';
import { analyzeCardImage, OCRResult } from '@/api/ocr';
import { getAccessToken } from '@/auth/tokenStorage';

const styles = cardScannerStyles;

interface ScanModalProps {
  purpose: ScanPurpose;
  onScanComplete: (card: Partial<WalletCardSummary>) => void;
  onClose: () => void;
}

export function ScanModal({ purpose, onScanComplete, onClose }: ScanModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [isProcessing, setIsProcessing] = useState(false);
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  const mapOcrToCard = (results: OCRResult[]): Partial<WalletCardSummary> => {
    const card: Partial<WalletCardSummary> = {
        nickname: '',
        organization: '',
        position: '',
        cardEmail: '',
        personPhone: '',
        companyPhone: '',
    };
    
    // Simple mapping strategy: take the highest confidence result for each field?
    // Or just overwrite. The list usually comes sorted or we iterate.
    // For phone/mobile, 'mobile' takes precedence over 'tel' usually.
    
    results.forEach(item => {
        const val = item.text;
        switch(item.label) {
            case 'name': 
              // Don't overwrite if existing is better? For now just take it
              card.nickname = val; 
              break;
            case 'company': card.organization = val; break;
            case 'position': card.position = val; break;
            case 'email': card.cardEmail = val; break;
            case 'mobile': card.personPhone = val; break;
            case 'tel': 
                if (!card.personPhone) card.personPhone = val; // fallback phone
                else if (!card.companyPhone) card.companyPhone = val;
                break;
            // Add address mapping if BusinessCard has address field
            // case 'address': card.address = val; break; 
        }
    });
    return card;
  };

  const handleCapture = async () => {
    if (!cameraRef.current || isProcessing) return;

    try {
      setIsProcessing(true);
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: true, // faster capture
      });

      if (!photo) {
          throw new Error('사진 촬영 실패');
      }

      const token = await getAccessToken();
      if (!token) {
        Alert.alert("오류", "로그인 정보가 없습니다.");
        onClose();
        return;
      }

      console.log("Analyzing image:", photo.uri);
      const data = await analyzeCardImage(token, photo.uri);
      
      if (data.status === 'success' && data.results) {
          const mappedCard = mapOcrToCard(data.results);
          console.log("OCR Success, Mapped:", mappedCard);
          onScanComplete(mappedCard);
      } else {
          Alert.alert("인식 실패", "명함 정보를 읽을 수 없습니다.");
      }

    } catch (error: any) {
      console.error("Camera/OCR Error:", error);
      Alert.alert("오류", "스캔 중 문제가 발생했습니다: " + error.message);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!permission) {
    // Camera permissions are still loading.
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <Text style={{color:'white', marginBottom: 20}}>카메라 권한이 필요합니다.</Text>
        <TouchableOpacity onPress={requestPermission} style={{padding:10, backgroundColor:'white'}}>
          <Text>권한 요청</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const titleText = purpose === 'ADD_CARD' ? '내 명함 스캔' : '명함 스캔';
  const instructionText = purpose === 'ADD_CARD' 
    ? '내 명함을 스캔해주세요'
    : '명함을 프레임 안에 맞춰주세요';

  return (
    <View style={styles.container}>
      <CameraView 
        style={StyleSheet.absoluteFill} 
        facing={facing}
        flash={flash}
        ref={cameraRef}
      />
      
      {/* Overlay UI */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.overlay}>
        <Text style={styles.title}>{titleText}</Text>
        <Text style={styles.subtitle}>{instructionText}</Text>
        
        <View style={styles.scanFrame}>
            <View style={styles.cornerTL} />
            <View style={styles.cornerTR} />
            <View style={styles.cornerBL} />
            <View style={styles.cornerBR} />
        </View>

        <View style={styles.controls}>
             {isProcessing ? (
                 <ActivityIndicator size="large" color="#fff" />
             ) : (
                <TouchableOpacity onPress={handleCapture} style={styles.captureButton}>
                    <View style={styles.captureInner} />
                </TouchableOpacity>
             )}
        </View>
      </View>
    </View>
  );
}
