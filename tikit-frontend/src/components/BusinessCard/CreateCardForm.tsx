import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/shared/createCardForm.styles';
import type { MyCardSummary } from '@/types/mycard';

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

  const handleSave = () => {
    console.log('[CreateCardForm] 명함 저장 시작');
    console.log('[CreateCardForm] 입력된 데이터:', { name, company, position, email, phone, designType });
    
    if (!name) {
      console.warn('[CreateCardForm] ⚠️ 이름이 없어서 저장 불가');
      return;
    }

    const designs = getAllCardDesigns();
    const selectedDesignIndex = designs.findIndex(d => d.id === designType);
    // 1-based index (default to 1 if not found)
    const designTemplateValue = selectedDesignIndex >= 0 ? selectedDesignIndex + 1 : 1;
    
    // Debug Log
    console.log(`[CreateCardForm] Saving... Type=${designType}, Index=${selectedDesignIndex}, TemplateValue=${designTemplateValue}`);

    const cardData = {
      nickname: name,
      organization: company,
      position,
      address,
      cardEmail: email,
      personPhone: phone,
      cardType: designType,
      designTemplate: designTemplateValue,
    };
    
    console.log('[CreateCardForm] onSave 콜백 호출:', cardData);
    onSave(cardData);
  };

  const designs = getAllCardDesigns();

  return (
    <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 취소</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{initialData?.cardId ? '내 명함 수정' : '명함 만들기'}</Text>
          <TouchableOpacity onPress={handleSave} style={styles.saveButton}>
            <Text style={styles.saveText}>저장</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.form}>
          <Text style={styles.label}>디자인</Text>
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

