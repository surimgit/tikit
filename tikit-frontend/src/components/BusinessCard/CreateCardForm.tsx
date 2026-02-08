import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Image, Alert, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { Feather } from '@expo/vector-icons';
import { chatApi } from '@/api/chatApi';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/shared/createCardForm.styles';
import type { MyCardSummary } from '@/types/mycard';
import Toast from 'react-native-toast-message';

const styles = createCardFormStyles;

interface CreateCardFormProps {
  initialData?: Partial<MyCardSummary>;
  onSave: (card: Partial<MyCardSummary>) => void;
  onBack: () => void;
}

export function CreateCardForm({ initialData, onSave, onBack }: CreateCardFormProps) {
  // 명함 정보 입력필드
  const [name, setName] = useState(initialData?.nickname || ''); // 이름
  const [company, setCompany] = useState(initialData?.organization || ''); // 회사
  const [position, setPosition] = useState(initialData?.position || ''); // 직책
  const [address, setAddress] = useState(initialData?.address || ''); // 주소
  const [email, setEmail] = useState(initialData?.cardEmail || ''); // 이메일
  const [phone, setPhone] = useState(initialData?.personPhone || ''); // 전화번호
  const [designType, setDesignType] = useState<CardDesignType>(initialData?.cardType as CardDesignType || 'game'); // 카드 디자인
  
  // 이미지 선택 및 업로드 상태
  const [profileImage, setProfileImage] = useState<string | null>(initialData?.profileImageUrl || null);
  const [isUploading, setIsUploading] = useState(false);

  // 이미지 선택 핸들러
  const pickImage = async () => {
    // 권한 요청
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    
    if (permissionResult.granted === false) {
      Toast.show({
        type: 'error',
        text1: '권한 거부',
        text2: '이미지 접근 권한이 필요합니다.',
      });
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [9, 16], // 세로 명함 비율 (9:16)
      quality: 0.8,
    });

    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const handleSave = async () => {
    console.log('[CreateCardForm] 명함 저장 시작');
    
    if (!name) {
      Toast.show({
        type: 'error',
        text1: '알림',
        text2: '이름은 필수 입력 항목입니다.',
      });
      return;
    }

    try {
        setIsUploading(true);
        let finalImageUrl = profileImage;

        // 이미지가 변경되었고, 로컬 파일인 경우 업로드 수행
        if (profileImage && (profileImage.startsWith('file://') || profileImage.startsWith('content://'))) {
             console.log('[CreateCardForm] 이미지 업로드 시작...');
             const uploadResult = await chatApi.uploadImage({ uri: profileImage });
             
             if (uploadResult && uploadResult.url) {
                 finalImageUrl = uploadResult.url;
                 console.log('[CreateCardForm] 이미지 업로드 성공:', finalImageUrl);
             } else {
                 throw new Error('이미지 업로드 응답에 URL이 없습니다.');
             }
        }

        const designs = getAllCardDesigns();
        const selectedDesignIndex = designs.findIndex(d => d.id === designType);
        const designTemplateValue = selectedDesignIndex >= 0 ? selectedDesignIndex + 1 : 1;
        
        const cardData = {
          nickname: name,
          organization: company,
          position,
          address,
          cardEmail: email,
          personPhone: phone,
          cardType: designType,
          designTemplate: designTemplateValue,
          profileImageUrl: finalImageUrl || undefined, // 이미지 URL 추가
        };
        
        console.log('[CreateCardForm] 최종 데이터 저장 요청:', cardData);
        onSave(cardData);

    } catch (error: any) {
        console.error('[CreateCardForm] 저장 중 오류 발생:', error);
        Toast.show({
          type: 'error',
          text1: '오류',
          text2: '저장 중 문제가 발생했습니다: ' + (error.message || '알 수 없는 오류'),
        });
    } finally {
        setIsUploading(false);
    }
  };

  const designs = getAllCardDesigns();
  const currentDesign = designs.find(d => d.id === designType) || designs[0];

  return (
    <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 취소</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{initialData?.cardId ? '내 명함 수정' : '명함 만들기'}</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton} disabled={isUploading}>
            <Text style={styles.saveText}>{isUploading ? '저장 중...' : '저장'}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form} contentContainerStyle={{ paddingBottom: 100 }}>
           {/* 이미지 미리보기 및 선택 영역 */}
           <View style={{ alignItems: 'center', marginBottom: 24, paddingHorizontal: 4 }}>
                <TouchableOpacity onPress={pickImage} style={{ 
                    width: '65%', aspectRatio: 0.63, borderRadius: 20, overflow: 'hidden', // 세로 비율 (1:1.58)
                    backgroundColor: '#1F2937', marginBottom: 12, elevation: 5,
                    borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)'
                }}>
                    {profileImage ? (
                        <Image source={{ uri: profileImage }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                    ) : (
                        <LinearGradient
                            colors={currentDesign.gradient || ['#374151', '#111827']}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                            style={{ width: '100%', height: '100%' }}
                        />
                    )}
                    
                    {/* 오버레이 (카메라 아이콘 & 텍스트) */}
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' }}>
                        <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', marginBottom: 10 }}>
                            <Feather name="camera" size={24} color="#FFF" />
                        </View>
                        <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '600' }}>
                            {profileImage ? '배경 이미지 변경' : '배경 이미지 추가'}
                        </Text>
                        
                        {/* 텍스트 미리보기 */}
                        <View style={{ position: 'absolute', bottom: 20, left: 24, right: 24 }}>
                            <Text style={{ color: '#FFF', fontSize: 24, fontWeight: '800', marginBottom: 4 }} numberOfLines={1}>{name || '이름'}</Text>
                            <Text style={{ color: 'rgba(255,255,255,0.9)', fontSize: 14, fontWeight: '500' }}>{company || '회사명'}</Text>
                        </View>
                    </View>
                </TouchableOpacity>

                {profileImage && (
                    <TouchableOpacity onPress={() => setProfileImage(null)} style={{ padding: 8, flexDirection: 'row', alignItems: 'center' }}>
                         <Feather name="trash-2" size={16} color="#EF4444" style={{ marginRight: 6 }} />
                         <Text style={{ color: '#EF4444', fontSize: 14, fontWeight: '500' }}>이미지 삭제 (기본 디자인 사용)</Text>
                    </TouchableOpacity>
                )}
            </View>

          <Text style={styles.label}>디자인 테마</Text>
          <View style={styles.designGrid}>
            {designs.map((design) => (
              <TouchableOpacity
                key={design.id}
                onPress={() => setDesignType(design.id)}
                style={{ flex: 1, minWidth: '45%' }}
              >
                <LinearGradient
                  colors={design.gradient || [design.bg, design.bg]}
                  start={{ x: 0, y: 0 }} 
                  end={{ x: 1, y: 1 }}
                  style={[
                    styles.designButton,
                    { flex: 0, width: '100%' }, // Reset flex/width for inner container
                    designType === design.id && styles.designButtonActive,
                  ]}
                >
                  <View />
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={styles.label}>이름 *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="홍길동"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.label}>회사/학교/팀</Text>
          <TextInput
            style={styles.input}
            value={company}
            onChangeText={setCompany}
            placeholder="Smart Connect"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.label}>직책/학년/포지션</Text>
          <TextInput
            style={styles.input}
            value={position}
            onChangeText={setPosition}
            placeholder="프로덕트 매니저"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.label}>주소</Text>
          <TextInput
            style={styles.input}
            value={address}
            onChangeText={setAddress}
            placeholder="서울 강남구 테헤란로 123"
            placeholderTextColor="#6B7280"
          />

          <Text style={styles.label}>이메일</Text>
          <TextInput
            style={styles.input}
            value={email}
            onChangeText={setEmail}
            placeholder="hong@example.com"
            placeholderTextColor="#6B7280"
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={styles.label}>전화번호</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="010-1234-5678"
            placeholderTextColor="#6B7280"
            keyboardType="phone-pad"
          />
        </ScrollView>
    </View>
  );
}

