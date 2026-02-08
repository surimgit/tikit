import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Image, ScrollView, Modal, TextInput } from 'react-native';
import { CameraView, useCameraPermissions, CameraType, FlashMode } from 'expo-camera';
import { WalletCardSummary } from '@/types/wallet';
import { ScanPurpose } from '@/app/state/app.types';
import { getAllCardDesigns, CardDesignType } from '@/utils/cardDesign';
import { cardScannerStyles } from '@/styles/shared/cardScanner.styles';
import { requestCardScan, getScanResult, ScanItem, CardScanResponse } from '@/api/ocr';
import { getAccessToken } from '@/auth/tokenStorage';
import Toast from 'react-native-toast-message';
const styles = cardScannerStyles;

interface ScanModalProps {
  purpose: ScanPurpose;
  onScanComplete: (card: Partial<WalletCardSummary> & { designTemplate?: number, cardType?: string }) => void;
  onClose: () => void;
}

type ScanStatus = 'CAMERA' | 'PROCESSING' | 'EDITING';

export function ScanModal({ purpose, onScanComplete, onClose }: ScanModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanStatus, setScanStatus] = useState<ScanStatus>('CAMERA');
  const [jobId, setJobId] = useState<string | null>(null);
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);
  const [scanItems, setScanItems] = useState<ScanItem[]>([]);
  
  // Temporary form state for Editing mode
  const [editForm, setEditForm] = useState<Partial<WalletCardSummary> & { designTemplate?: number, cardType?: string }>({});
  const [selectedDesign, setSelectedDesign] = useState<CardDesignType>('game');
  
  const cameraRef = useRef<CameraView>(null);
  const [facing, setFacing] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');

  useEffect(() => {
    if (!permission?.granted) {
      requestPermission();
    }
  }, [permission]);

  // Polling Logic
  useEffect(() => {
     let intervalId: NodeJS.Timeout;
     
     if (scanStatus === 'PROCESSING' && jobId) {
         console.log("[ScanModal] Starting polling for job:", jobId);
         
         const poll = async () => {
             try {
                const token = await getAccessToken();
                if (!token) return;
                
                console.log("[ScanModal] Requesting result for job:", jobId);
                const result = await getScanResult(token, jobId);
                console.log("[ScanModal] Polling Result Status:", result.status);
                
                if (result.status === 'DONE') {
                    console.log("[ScanModal] Status is DONE. Stopping poll.");
                    clearInterval(intervalId); // Stop interval
                    
                    // Safe mapping
                    const items = result.items || [];
                    const form = {
                        nickname: result.name || '',
                        organization: result.organization || '',
                        position: result.position || '',
                        cardEmail: result.email || '',
                        personPhone: result.phoneNumber || '',
                    };
                    
                    console.log("[ScanModal] Mapped Data:", form);
                    
                    setScanItems(items);
                    
                    // Always show EDITING (internal) form regardless of purpose, 
                    // so users can pick color inside ScanModal for ADD_CARD too.
                    setEditForm(form);
                    setScanStatus('EDITING'); 
                    
                } else if (result.status === 'FAILED') {
                    clearInterval(intervalId);
                    Toast.show({
                      type: 'error',
                      text1: '실패',
                      text2: '명함 인식에 실패했습니다.',
                    });
                    setScanStatus('CAMERA');
                }
             } catch (e) {
                 console.error("[ScanModal] Polling Error:", e);
             }
         };

         // Call immediately once, then interval
         poll(); 
         intervalId = setInterval(poll, 2000);
     }
     
     return () => {
         if (intervalId) {
             console.log("[ScanModal] Clearing interval");
             clearInterval(intervalId);
         }
     }
  }, [scanStatus, jobId]);

  const handleCapture = async () => {
    if (!cameraRef.current || scanStatus !== 'CAMERA') return;

    try {
      // 1. Capture
      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
        skipProcessing: true,
      });

      if (!photo) throw new Error('사진 촬영 실패');
      setCapturedImageUri(photo.uri);
      setScanStatus('PROCESSING');

      // 2. Request Scan
      const token = await getAccessToken();
      if (!token) {
        Toast.show({
          type: 'error',
          text1: '오류',
          text2: '로그인 정보가 없습니다.',
        });
        onClose();
        return;
      }

      console.log("Requesting Scan for:", photo.uri);
      const newJobId = await requestCardScan(token, photo.uri);
      setJobId(newJobId);
      
    } catch (error: any) {
      console.error("Capture/Request Error:", error);
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: "스캔 요청 실패: " + error.message,
      });
      setScanStatus('CAMERA');
    }
  };
  
  const handleSave = () => {
      // Finalize
      const designs = getAllCardDesigns();
      const selectedIndex = designs.findIndex(d => d.id === selectedDesign);
      // 1-based logic
      const tmplVal = selectedIndex >= 0 ? selectedIndex + 1 : 1;

      const itemsToSave = {
          ...editForm,
          cardType: selectedDesign,
          designTemplate: tmplVal
      };
      
      onScanComplete(itemsToSave);
  };

  const handleRetry = () => {
      setScanStatus('CAMERA');
      setJobId(null);
      setCapturedImageUri(null);
      setScanItems([]);
  };

  if (!permission) return <View style={styles.container} />;
  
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
  
if (scanStatus === 'EDITING') {
    // If capturedImageUri is null (should not happen in EDITING), render nothing or fallback
    if (!capturedImageUri) return <View style={styles.container} />;

      return (
          <View style={[styles.container, { backgroundColor: '#000000' }]}>
              <View style={[styles.header, { backgroundColor: '#000000' }]}>
                  <TouchableOpacity onPress={handleRetry} style={{padding: 10}}>
                      <Text style={{color:'white'}}>재촬영</Text>
                  </TouchableOpacity>
                  <Text style={{color:'white', fontSize: 18, fontWeight: 'bold'}}>명함 정보 확인</Text>
                  <TouchableOpacity onPress={handleSave} style={{padding: 10}}>
                      <Text style={{color:'#4CAF50', fontSize: 16, fontWeight:'bold'}}>완료</Text>
                  </TouchableOpacity>
              </View>
              
              <ScrollView style={{flex: 1, width: '100%', backgroundColor: '#000000'}}>
                  {/* Image Preview */}
                  <Image source={{ uri: capturedImageUri }} style={{ width: '100%', height: 250, resizeMode: 'contain', backgroundColor: '#000' }} />
                  
                  {/* Detected Items List */}
                  <View style={{padding: 15, backgroundColor: '#000000'}}>
                      <Text style={{color: '#aaa', marginBottom: 10}}>* 감지된 텍스트 (터치하여 수정)</Text>
                      {scanItems.length === 0 && <Text style={{color: '#666'}}>감지된 텍스트가 없습니다.</Text>}
                      <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 8}}>
                          {scanItems.map((item, idx) => (
                              <TouchableOpacity key={idx} style={{backgroundColor: '#333', padding: 8, borderRadius: 4, marginBottom: 5}}>
                                  <Text style={{color: '#fff', fontSize: 12}}>
                                      <Text style={{color: '#4CAF50'}}>[{item.label}]</Text> {item.text}
                                  </Text>
                              </TouchableOpacity>
                          ))}
                      </View>
                  </View>
                  
                  {/* Manual Edit Form */}
                  <View style={{padding: 20}}>
                      <Text style={localStyles.label}>이름</Text>
                      <TextInput 
                          style={localStyles.input} 
                          value={editForm.nickname} 
                          onChangeText={(t) => setEditForm({...editForm, nickname: t})}
                          placeholder="이름"
                          placeholderTextColor="#666"
                      />
                      
                      <Text style={localStyles.label}>회사</Text>
                      <TextInput 
                          style={localStyles.input} 
                          value={editForm.organization} 
                          onChangeText={(t) => setEditForm({...editForm, organization: t})}
                          placeholder="회사"
                          placeholderTextColor="#666"
                      />
                      
                      <Text style={localStyles.label}>직책</Text>
                      <TextInput 
                          style={localStyles.input} 
                          value={editForm.position} 
                          onChangeText={(t) => setEditForm({...editForm, position: t})}
                          placeholder="직책"
                          placeholderTextColor="#666"
                      />
                      
                      <Text style={localStyles.label}>전화번호</Text>
                      <TextInput 
                          style={localStyles.input} 
                          value={editForm.personPhone} 
                          onChangeText={(t) => setEditForm({...editForm, personPhone: t})}
                          placeholder="010-0000-0000"
                          placeholderTextColor="#666"
                      />
                      
                      <Text style={localStyles.label}>이메일</Text>
                      <TextInput 
                          style={localStyles.input} 
                          value={editForm.cardEmail} 
                          onChangeText={(t) => setEditForm({...editForm, cardEmail: t})}
                          placeholder="user@example.com"
                          placeholderTextColor="#666"
                      />

                      {/* 디자인 선택 UI (ADD_CARD 용) */}
                      {purpose === 'ADD_CARD' && (
                          <View style={{marginTop: 24, marginBottom: 48}}>
                              <Text style={localStyles.label}>디자인 선택</Text>
                              <View style={localStyles.designGrid}>
                                  {getAllCardDesigns().map((design) => (
                                      <TouchableOpacity
                                          key={design.id}
                                          style={[
                                              localStyles.designButton,
                                              { backgroundColor: design.bg },
                                              selectedDesign === design.id && { borderColor: '#FFFFFF' }
                                          ]}
                                          onPress={() => setSelectedDesign(design.id)}
                                      >
                                          <View />
                                      </TouchableOpacity>
                                  ))}
                              </View>
                          </View>
                      )}
                  </View>
              </ScrollView>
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
             {scanStatus === 'PROCESSING' ? (
                 <View style={{alignItems: 'center'}}>
                     <ActivityIndicator size="large" color="#fff" />
                     <Text style={{color: 'white', marginTop: 10}}>분석 중...</Text>
                 </View>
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

const localStyles = StyleSheet.create({
    label: {
        color: '#aaa',
        marginBottom: 5,
        fontSize: 12,
    },
    input: {
        backgroundColor: '#333',
        color: 'white',
        padding: 12,
        borderRadius: 8,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#444'
    },
    designGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
        marginTop: 8,
    },
    designButton: {
        flex: 1,
        minWidth: '30%',
        borderRadius: 12,
        padding: 16,
        alignItems: 'center',
        gap: 8,
        borderWidth: 3,
        borderColor: 'transparent',
    },
    designEmoji: { fontSize: 28 },
    designLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: 'rgba(255,255,255,0.7)',
    },
});

