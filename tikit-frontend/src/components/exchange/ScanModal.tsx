import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet, Image, ScrollView, TextInput, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import { getCardScanResult, createCardScan } from '@/services/cardscan';
import { createMyCard } from '@/services/mycard';
import { isSuccess } from '@/utils/http';
import { cardScannerStyles } from '@/styles/shared/cardScanner.styles';
import type { CardScanResultResponse, CardScanStatus, CardScanRequest, ScanItem } from '@/types/cardscan';
import type { ScanPurpose } from '@/app/state/app.types';

const styles = cardScannerStyles;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ScanModalProps {
  purpose: ScanPurpose;
  accessToken: string | null;
  onScanComplete: (card: any) => void;
  onClose: () => void;
}

export function ScanModal({ purpose, accessToken, onScanComplete, onClose }: ScanModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanning, setScanning] = useState(false);
  const [jobId, setJobId] = useState<string | null>(null);
  const [status, setStatus] = useState<CardScanStatus>('PENDING');
  
  // 편집용 상태
  const [capturedImageUri, setCapturedImageUri] = useState<string | null>(null);
  const [scanItems, setScanItems] = useState<ScanItem[]>([]);
  const [editForm, setEditForm] = useState<any>({});
  const [activeField, setActiveField] = useState<string | null>(null); // 현재 포커스된 필드
  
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
    if (!accessToken) return;

    try {
      const response = await getCardScanResult(accessToken, pollJobId);

      if (isSuccess(response)) {
        const data = response.data;
        console.log(`[ScanModal] Polling jobId=${pollJobId}, status=${data.status}`);
        
        if (data.status === 'COMPLETED' || data.status === 'DONE') {
          console.log('[ScanModal] ✅ 명함 스캔 완료. 편집 모드 전환');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          
          setScanItems(data.items || []);
          // 사용자의 요청: "실제로 넣을라면 아마 이름:홍길동 이렇게 미리 넣는게 불가능에 가깝... 입력창은 그냥 비워두고"
          setEditForm({
             nickname: '',
             organization: '',
             position: '',
             cardEmail: '',
             personPhone: '',
             companyPhone: '',
             cardType: 'blue', // 기본 디자인
          });
          setStatus('COMPLETED');
        } else if (data.status === 'FAILED') {
          console.error('[ScanModal] ❌ 명함 스캔 실패');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          Alert.alert('스캔 실패', '명함을 인식하지 못했습니다.');
          handleRetry();
        }
      } 
    } catch (error) {
      console.error('[ScanModal] 💥 폴링 오류:', error);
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
      
      setCapturedImageUri(photo.uri);
      setScanning(true);
      setStatus('IN_PROGRESS');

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

      pollScanResult(response.jobId);
      pollIntervalRef.current = setInterval(() => {
        pollScanResult(response.jobId);
      }, 2000);

    } catch (error: any) {
      console.error('[ScanModal] 촬영/업로드 오류:', error);
      Alert.alert('오류', `명함 촬영 중 오류 발생: ${error?.message || '알 수 없는 오류'}`);
      setScanning(false);
    }
  };

  const handleRetry = () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      setScanning(false);
      setJobId(null);
      setStatus('PENDING');
      setCapturedImageUri(null);
      setScanItems([]);
  };
  
  const handleSave = async () => {
      if (!accessToken) return;
      
      console.log('[ScanModal] 명함 저장 요청:', editForm);
      try {
          // 직접 생성 로직과 동일하게 createMyCard 호출
          const response = await createMyCard(accessToken, editForm);
          if (isSuccess(response)) {
             Alert.alert('완료', '명함이 저장되었습니다.');
             onScanComplete(editForm);
          } else {
             Alert.alert('저장 실패', '명함을 저장하지 못했습니다.');
          }
      } catch (e) {
          console.error('[ScanModal] 저장 에러:', e);
          Alert.alert('오류', '저장 중 오류가 발생했습니다.');
      }
  };

  const handleCancel = () => {
    if (pollIntervalRef.current) {
      clearInterval(pollIntervalRef.current);
    }
    onClose();
  };

  const insertTextToActiveField = (text: string) => {
      if (activeField && setEditForm) {
          setEditForm((prev: any) => {
              const currentVal = prev[activeField] || '';
              // 이미 값이 잇으면 공백을 두고 이어붙임
              const newVal = currentVal ? `${currentVal} ${text}` : text;
              return {
                  ...prev,
                  [activeField]: newVal
              };
          });
      }
  };


  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
      return <View style={styles.container}><Text style={{color:'white'}}>Need Camera Permission</Text></View>;
  }

  // --- [편집 화면] Bottom Sheet UI ---
  if (status === 'COMPLETED' && capturedImageUri) {
      // (제거된 필터링 로직)
 
      return (
          <View style={localStyles.editContainer}>
               {/* 1. 배경 이미지 (상단) */}
              <View style={localStyles.imageContainer}>
                  <Image source={{ uri: capturedImageUri }} style={localStyles.previewImage} />
                  <TouchableOpacity onPress={handleRetry} style={localStyles.retryButton}>
                      <Ionicons name="camera-reverse" size={24} color="white" />
                  </TouchableOpacity>
              </View>

               {/* 2. Bottom Sheet (입력 폼) */}
              <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={localStyles.bottomSheet}
              >
                  <View style={localStyles.sheetHandle} />
                  
                  <View style={localStyles.headerRow}>
                      <Text style={localStyles.sheetTitle}>내용 확인</Text>
                      <TouchableOpacity onPress={handleSave}>
                          <Text style={localStyles.doneButton}>완료</Text>
                      </TouchableOpacity>
                  </View>

                   {/* 3. Detected Chips (Horizontal Scroll) */}
                  <View style={[localStyles.chipsContainer, { paddingHorizontal: 20 }]}>
                      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                          {scanItems.length === 0 ? (
                              <Text style={{color:'#999', fontSize: 13}}>감지된 텍스트가 없습니다.</Text>
                          ) : scanItems.map((item, idx) => (
                              <TouchableOpacity 
                                key={idx} 
                                style={[
                                    localStyles.chip, 
                                    // activeField && isLabelMatch(...) 제거
                                ]}
                                onPress={() => insertTextToActiveField(item.text)}
                              >
                                  <Text style={[
                                      localStyles.chipText,
                                      // activeField && isLabelMatch(...) 제거
                                  ]}>
                                      {item.text}
                                  </Text>
                              </TouchableOpacity>
                          ))}
                      </ScrollView>
                  </View>

                  {/* 4. Input Fields */}
                  <ScrollView style={localStyles.formScroll} contentContainerStyle={{paddingBottom: 40}}>
                      <FloatingInput 
                        icon="person-outline" 
                        label="이름" 
                        value={editForm.nickname} 
                        onChange={(t) => setEditForm({...editForm, nickname: t})} 
                        onFocus={() => setActiveField('nickname')}
                        active={activeField === 'nickname'}
                      />
                      <FloatingInput 
                        icon="business-outline" 
                        label="회사" 
                        value={editForm.organization} 
                        onChange={(t) => setEditForm({...editForm, organization: t})} 
                        onFocus={() => setActiveField('organization')}
                        active={activeField === 'organization'}
                      />
                      <FloatingInput 
                        icon="briefcase-outline" 
                        label="직책" 
                        value={editForm.position} 
                        onChange={(t) => setEditForm({...editForm, position: t})} 
                        onFocus={() => setActiveField('position')}
                        active={activeField === 'position'}
                      />
                      <FloatingInput 
                        icon="call-outline" 
                        label="전화번호" 
                        value={editForm.personPhone} 
                        onChange={(t) => setEditForm({...editForm, personPhone: t})} 
                        onFocus={() => setActiveField('personPhone')}
                        active={activeField === 'personPhone'}
                      />
                      <FloatingInput 
                        icon="mail-outline" 
                        label="이메일" 
                        value={editForm.cardEmail} 
                        onChange={(t) => setEditForm({...editForm, cardEmail: t})} 
                        onFocus={() => setActiveField('cardEmail')}
                        active={activeField === 'cardEmail'}
                      />
                  </ScrollView>
              </KeyboardAvoidingView>
          </View>
      );
  }

  // --- [촬영 화면] ---
  const titleText = purpose === 'ADD_CARD' ? '내 명함 스캔' : '명함 스캔';
  const instructionText = purpose === 'ADD_CARD' ? '내 명함을 맞춰주세요' : '명함을 맞춰주세요';

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleCancel} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
        <Text style={styles.title}>{titleText}</Text>
        <TouchableOpacity style={{width: 40}} /> 
      </View>

      {/* Camera Area */}
      <View style={styles.scanArea}>
        {!scanning && (
          <CameraView style={StyleSheet.absoluteFill} facing="back" ref={cameraRef} />
        )}
        
        {/* Loading Overlay */}
        {scanning && (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: '#000', justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color="#4CAF50" />
                <Text style={{color: 'white', marginTop: 20, fontSize: 16}}>
                    {status === 'IN_PROGRESS' ? '이미지 업로드 중...' : '명함 내용을 읽고 있어요...'}
                </Text>
            </View>
        )}
        
        {/* Clean Rectangle Frame Guide */}
        {!scanning && (
            <View style={localStyles.rectFrameContainer}>
                <View style={localStyles.rectFrame} />
                <Text style={localStyles.rectGuideText}>{instructionText}</Text>
            </View>
        )}
      </View>

      <View style={styles.controls}>
        {!scanning && (
            <TouchableOpacity onPress={handleCapture} style={styles.captureButton}>
                <View style={styles.captureInner} />
            </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

// Helper: Horizontal Layout Input (Icon | Label ... Gap ... | Input)
interface FloatingInputProps {
    icon: any;
    label: string;
    value: string;
    onChange: (text: string) => void;
    onFocus: () => void;
    active: boolean;
}

const FloatingInput = ({ icon, label, value, onChange, onFocus, active }: FloatingInputProps) => {
    return (
        <View style={[localStyles.inputContainer, active && localStyles.activeInputContainer]}>
            <View style={localStyles.iconContainer}>
                 <Ionicons name={icon} size={20} color={active ? '#8B5CF6' : '#999'} />
            </View>
            
            {/* Horizontal Layout: Label (Fixed Width) -> Gap -> Input */}
            <View style={{flexDirection: 'row', alignItems: 'center', flex: 1}}>
                <Text style={[localStyles.labelFixed, { color: active ? '#8B5CF6' : '#AAA' }]}>
                    {label}
                </Text>
                
                <TextInput 
                    style={localStyles.textInput}
                    value={value}
                    onChangeText={onChange}
                    onFocus={onFocus}
                    placeholder={!value ? `입력해주세요` : ''}
                    placeholderTextColor="#555"
                />
            </View>
        </View>
    );
};

const localStyles = StyleSheet.create({
    // Edit Screen
    editContainer: {
        flex: 1,
        backgroundColor: '#000',
    },
    imageContainer: {
        height: '40%', // 상단 차지
        width: '100%',
        backgroundColor: '#111',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 20, // 위아래 여백을 줘서 가로 느낌 강조
    },
    previewImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'contain', 
        transform: [{ rotate: '90deg' }], // 세로로 찍힌 명함을 가로로 눕혀 보여줌
    },
    retryButton: {
        position: 'absolute',
        top: 40,
        left: 20,
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 8,
        borderRadius: 20,
    },
    
    // Bottom Sheet
    bottomSheet: {
        flex: 1,
        backgroundColor: '#1E1E1E',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        marginTop: -20, // 이미지 위로 살짝 겹치게
        paddingTop: 10,
        paddingHorizontal: 0,
        elevation: 10,
    },
    sheetHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#444',
        borderRadius: 3,
        alignSelf: 'center',
        marginBottom: 15,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 15,
    },
    sheetTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    doneButton: {
        color: '#8B5CF6', // Tikit Brand Purple
        fontSize: 16,
        fontWeight: 'bold',
    },

    // Filter Chips
    chipsContainer: {
        height: 50,
        marginBottom: 10,
        // paddingHorizontal is applied inline above to the View (20)
    },
    chip: {
        backgroundColor: '#333',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginRight: 8,
        justifyContent: 'center',
        height: 36,
    },
    activeChip: {
        backgroundColor: '#8B5CF6',
        borderWidth: 1,
        borderColor: '#A78BFA',
    },
    chipText: {
        color: '#ddd',
        fontSize: 14,
    },
    activeChipText: {
        color: 'white',
        fontWeight: 'bold',
    },
    
    // Form
    formScroll: {
        flex: 1,
        paddingHorizontal: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2A2A2A',
        borderRadius: 12,
        marginBottom: 12,
        paddingHorizontal: 15,
        height: 56,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    activeInputContainer: {
        borderColor: '#8B5CF6', // Active Border
        backgroundColor: '#323232', // Slightly Lighter
    },
    iconContainer: {
        marginRight: 10,
        width: 24,
        alignItems: 'center',
    },
    // Left-aligned Label
    labelFixed: {
        fontSize: 14,
        width: 60, // Fixed width for alignment "Gap"
        fontWeight: '600',
    },
    textInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        height: '100%',
        marginLeft: 10, // Additional logic gap
    },
    // Removed old floatingLabel styles

    // Rectangle Guide Frame
    rectFrameContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rectFrame: {
        width: SCREEN_WIDTH * 0.75, // 좀 더 넓게
        height: (SCREEN_WIDTH * 0.75) * 0.6, 
        borderWidth: 2,
        borderColor: 'white', 
        opacity: 0.8,
        borderRadius: 8,
    },
    rectGuideText: {
        marginTop: 20,
        color: 'white',
        fontSize: 14,
        opacity: 0.8,
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12
    }
});
