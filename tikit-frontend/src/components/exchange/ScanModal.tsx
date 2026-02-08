import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet, Image, ScrollView, TextInput, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { getCardScanResult, createCardScan } from '@/services/cardscan';
import { createMyCard } from '@/services/mycard';
import { isSuccess } from '@/utils/http';
import { cardScannerStyles } from '@/styles/shared/cardScanner.styles';
import { getAllCardDesigns } from '@/utils/cardDesign';
import type { CardScanResultResponse, CardScanStatus, CardScanRequest, ScanItem } from '@/types/cardscan';
import type { ScanPurpose } from '@/app/state/app.types';
import { MyCardSummary } from '@/types';
import Toast from 'react-native-toast-message';
const styles = cardScannerStyles;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface ScanModalProps {
  purpose: ScanPurpose;
  accessToken: string | null;
  // [Fix] purpose를 함께 전달받도록 서명 변경
  onScanComplete: (card: any, purpose?: ScanPurpose) => void;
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
             address: '',
             cardEmail: '',
             personPhone: '',
             companyPhone: '',
             // [Backend Fix] cardType must be 'GENERAL' or 'PASS'. designTemplate (int) controls the look.
             cardType: 'GENERAL', 
             designTemplate: 1, // 1="blue" (default)
          });
          setStatus('COMPLETED');
        } else if (data.status === 'FAILED') {
          console.error('[ScanModal] ❌ 명함 스캔 실패');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          Toast.show({
            type: 'error',
            text1: '스캔 실패',
            text2: '명함을 인식하지 못했습니다.',
          });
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
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: '로그인 정보가 없습니다.',
      });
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
      
      let finalUri = photo.uri;

      // --- Crop Process (Safe) ---
      // try {
      //   const originW = photo.width;
      //   const originH = photo.height;
        
      //   console.log(`[ScanModal] Original Size: ${originW}x${originH}`);

      //   if (originW > 0 && originH > 0) {
      //       // 사용자가 맞추는 가이드라인은 가로가 길고 세로가 짧은 직사각형 (10:6 비율)
      //       // 화면상 UI 비율에 맞춰 크롭 영역 계산
      //       const minDimension = Math.min(originW, originH);
      //       const cropWidth = minDimension * 0.8;
      //       const cropHeight = cropWidth * 0.6; // 명함 비율 10:6

      //       // 시작 좌표 계산 (음수 방지 및 정수 변환)
      //       // 중앙 정렬
      //       let cropX = Math.max(0, (originW - cropWidth) / 2);
      //       let cropY = Math.max(0, (originH - cropHeight) / 2);

      //       // 범위 초과 방지 (이미지 크기를 넘지 않도록)
      //       if (cropX + cropWidth > originW) cropX = originW - cropWidth;
      //       if (cropY + cropHeight > originH) cropY = originH - cropHeight;
            
      //       console.log(`[ScanModal] Crop Rect: x=${cropX}, y=${cropY}, w=${cropWidth}, h=${cropHeight}`);

      //       const manipResult = await manipulateAsync(
      //           photo.uri,
      //           [{
      //               crop: {
      //                   originX: cropX,
      //                   originY: cropY,
      //                   width: cropWidth,
      //                   height: cropHeight,
      //               }
      //           }],
      //           { compress: 0.8, format: SaveFormat.JPEG }
      //       );
      //       finalUri = manipResult.uri;
      //       console.log('[ScanModal] Crop Success');
      //   }
      // } catch (cropError) {
      //     console.error('[ScanModal] Crop Failed, using original image:', cropError);
      //     // 크롭 실패 시 원본 사용 (앱 종료 방지)
      //     finalUri = photo.uri; 
      // }

      setCapturedImageUri(finalUri);
      setScanning(true);
      setStatus('IN_PROGRESS');

      const cropWidth = 1000;
      const cropHeight = 600;

      // 4. (백엔드 전송용) 중앙 Crop 파라미터를 함께 전송 
      // 클라이언트에서 자르지 못하므로, 서버(AI)에게 "이만큼만 봐달라"고 요청하거나
      // 또는 전송 전에 JS 레벨에서 이미지를 자를 수 있는 다른 방법(Editor)을 써야 하는데 
      // 현재 native 모듈 이슈가 있으므로...
      // 차선책: 그냥 전체 이미지를 보냅니다. (User: "어 사진 잘 찍혀")
      
      // TODO: 추후 네이티브 빌드(npx expo run:android)를 다시 수행하여 Crop 기능을 활성화해야 합니다.
      
      const fileData = {
        uri: finalUri,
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
      Toast.show({
        type: 'error',
        text1: '오류',
        text2: `명함 촬영 중 오류 발생: ${error?.message || '알 수 없는 오류'}`,
      });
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
      
      const payload = {
          ...editForm,
          // Backend CardType enum only accepts GENERAL | PASS.
          cardType: 'GENERAL',
      };
      console.log('[ScanModal] 명함 저장 요청:', payload);
      try {
          // 직접 생성 로직과 동일하게 createMyCard 호출
          const response = await createMyCard(accessToken, payload);
          if (isSuccess(response)) {
             // [User Request] Alert를 띄우고, 확인을 누르면 이동 (다시 복구)
             // 이유: 사용자 피드백 "알림도 보내져야지 당연히"에 따라 알림 복구
             Alert.alert('완료', '명함이 저장되었습니다.', [
                 {
                     text: '확인',
                     onPress: () => {
                         console.log('[ScanModal] 저장 완료 확인 버튼 클릭. Purpose:', purpose);
                         // [Fix] purpose를 강제로 'ADD_CARD'로 설정 (내 명함을 생성했으므로)
                         // 기존 purpose가 'EXCHANGE'여도, handleSave 흐름은 '내 명함 생성'임.
                         const overridePurpose = 'EXCHANGE';
                         onScanComplete(editForm, overridePurpose);
                     }
                 }
             ]);
          } else {
             Toast.show({
                type: 'error',
                text1: '저장 실패',
                text2: '명함을 저장하지 못했습니다.',
             });
          }
      } catch (e) {
          console.error('[ScanModal] 저장 에러:', e);
          Toast.show({
            type: 'error',
            text1: '오류',
            text2: '저장 중 오류가 발생했습니다.',
          });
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

  // --- [편집 화면] Full Screen UI ---
  if (status === 'COMPLETED') {
      return (
          <View style={localStyles.editContainer}>
               {/* 1. Header (Navigation) */}
               <View style={localStyles.editHeader}>
                  <TouchableOpacity onPress={handleRetry} style={localStyles.iconButton}>
                      <Ionicons name="arrow-back" size={24} color="#fff" />
                  </TouchableOpacity>
                  <Text style={localStyles.headerTitle}>정보 확인</Text>
                  <View style={{width: 40}} /> 
               </View>

               {/* 2. Main Content */}
              <KeyboardAvoidingView 
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
              >
                  <ScrollView 
                    style={localStyles.formScroll} 
                    contentContainerStyle={{paddingBottom: 120}}
                    showsVerticalScrollIndicator={false}
                  >
                      {/* Guide Text */}
                      <View style={{paddingHorizontal: 20, marginBottom: 20}}>
                        <Text style={localStyles.guideBigText}>
                            <Text style={{color: '#8B5CF6'}}>터치</Text>해서 빈칸을 채워보세요
                        </Text>
                        <Text style={localStyles.guideSubText}>
                            인식된 텍스트를 누르면 입력창에 추가됩니다.
                        </Text>
                      </View>

                      {/* 3. Detected Chips */}
                      <View style={localStyles.chipsContainer}>
                          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{paddingHorizontal: 20}}>
                              {scanItems.length === 0 ? (
                                  <Text style={{color:'#666', fontSize: 13}}>감지된 텍스트가 없습니다.</Text>
                              ) : scanItems.map((item, idx) => (
                                  <TouchableOpacity 
                                    key={idx} 
                                    style={localStyles.chip}
                                    onPress={() => insertTextToActiveField(item.text)}
                                    activeOpacity={0.7}
                                  >
                                      <Text style={localStyles.chipText}>{item.text}</Text>
                                  </TouchableOpacity>
                              ))}
                          </ScrollView>
                      </View>

                      {/* 4. Input Fields */}
                      <View style={{paddingHorizontal: 20}}>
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
                            icon="location-outline" 
                            label="주소" 
                            value={editForm.address} 
                            onChange={(t) => setEditForm({...editForm, address: t})} 
                            onFocus={() => setActiveField('address')}
                            active={activeField === 'address'}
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

                          {/* Design Selection (Bottom) - Only for ADD_CARD */}
                          {purpose === 'ADD_CARD' && (
                              <View style={{marginTop: 30, marginBottom: 20}}>
                                <Text style={{color: '#aaa', fontSize: 13, marginBottom: 12, fontWeight: '600'}}>명함 디자인 선택</Text>
                                <View style={{flexDirection: 'row', flexWrap: 'wrap', gap: 10}}>
                                    {getAllCardDesigns().map((design, idx) => {
                                        const isSelected = (editForm.designTemplate ?? 1) === (idx + 1);
                                        return (
                                            <TouchableOpacity
                                                key={design.id}
                                                onPress={() => setEditForm(prev => ({ 
                                                    ...prev,
                                                    // CardType is backend enum (GENERAL | PASS). Keep it stable.
                                                    designTemplate: idx + 1 
                                                }))}
                                            >
                                                <LinearGradient
                                                    colors={design.gradient || [design.bg, design.bg]}
                                                    style={{
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        width: 60,
                                                        height: 70,
                                                        borderRadius: 12,
                                                        borderWidth: isSelected ? 2 : 0,
                                                        borderColor: 'white',
                                                        opacity: isSelected ? 1 : 0.6
                                                    }}
                                                >
                                                   <View />
                                                </LinearGradient>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                              </View>
                          )}
                      </View>
                  </ScrollView>
              </KeyboardAvoidingView>

              {/* 5. Floating Save Button */}
              <View style={localStyles.bottomContainer}>
                  <TouchableOpacity onPress={handleSave} style={localStyles.saveButton}>
                      <Text style={localStyles.saveButtonText}>저장하기</Text>
                  </TouchableOpacity>
              </View>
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
    // Edit Screen (Full Screen Dark Theme)
    editContainer: {
        flex: 1,
        backgroundColor: '#000000', // Deep Dark Background (User requested Black)
        paddingTop: Platform.OS === 'android' ? 40 : 60,
    },
    editHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 30, // Spacing before content
        height: 50,
    },
    headerTitle: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    iconButton: {
        padding: 5,
    },
    
    // Guide Texts
    guideBigText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 8,
        lineHeight: 32,
    },
    guideSubText: {
        color: '#aaa',
        fontSize: 14,
        lineHeight: 20,
    },

    // Filter Chips
    chipsContainer: {
        height: 60,
        marginBottom: 20,
    },
    chip: {
        backgroundColor: '#2A2A2A',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 12,
        marginRight: 10,
        justifyContent: 'center',
        height: 44,
        borderWidth: 1,
        borderColor: '#333',
    },
    chipText: {
        color: '#ddd',
        fontSize: 15,
        fontWeight: '500',
    },
    
    // Form
    formScroll: {
        flex: 1,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1E1E1E', // Slightly lighter than bg
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 20,
        height: 64,
        borderWidth: 1,
        borderColor: '#333',
    },
    activeInputContainer: {
        borderColor: '#8B5CF6', // Active Purple Border
        backgroundColor: '#252030', // Very subtle purple tint bg
    },
    iconContainer: {
        marginRight: 15,
        width: 24,
        alignItems: 'center',
    },
    labelFixed: {
        fontSize: 14,
        width: 60, 
        fontWeight: '600',
    },
    textInput: {
        flex: 1,
        color: 'white',
        fontSize: 16,
        height: '100%',
        marginLeft: 10, 
    },

    // Bottom Action Area
    bottomContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: 20,
        backgroundColor: '#121212', // Cover content behind
        borderTopWidth: 1,
        borderTopColor: '#222',
        paddingBottom: Platform.OS === 'ios' ? 40 : 20,
    },
    saveButton: {
        backgroundColor: '#8B5CF6',
        borderRadius: 16,
        height: 56,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#8B5CF6",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },

    // Legacy (Used for Rectangle Guide Frame)
    rectFrameContainer: {
        ...StyleSheet.absoluteFillObject,
        justifyContent: 'center',
        alignItems: 'center',
    },
    rectFrame: {
        width: SCREEN_WIDTH * 0.75, 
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
