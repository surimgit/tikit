import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/shared/createCardForm.styles';
import type { MyCardSummary } from '@/types/mycard';

const styles = createCardFormStyles;

interface EditCardFormProps {
  initialData?: Partial<MyCardSummary>;
  onSave: (card: Partial<MyCardSummary>) => void;
  onBack: () => void;
}

export function EditCardForm({ initialData, onSave, onBack }: EditCardFormProps) {
  // 초기 데이터 정규화 (백엔드 필드명 → UI 필드명)
  const normalize = (data?: any) => ({
    id: data?.id ?? data?.cardId,
    name: data?.name ?? data?.nickname ?? '',
    company: data?.company ?? data?.organization ?? '',
    position: data?.position ?? '',
    address: data?.address ?? '',
    email: data?.email ?? data?.cardEmail ?? '',
    phone: data?.phone ?? data?.personPhone ?? '',
    designType: ((data?.designType ?? data?.cardType) as CardDesignType) ?? 'game',
  });

  const initial = normalize(initialData);

  // 명함 정보 입력필드 (정규화된 데이터로 초기화)
  const [name, setName] = useState(initial.name);
  const [company, setCompany] = useState(initial.company);
  const [position, setPosition] = useState(initial.position);
  const [address, setAddress] = useState(initial.address);
  const [email, setEmail] = useState(initial.email);
  const [phone, setPhone] = useState(initial.phone);
  const [designType, setDesignType] = useState<CardDesignType>(initial.designType);

  console.log(initialData, 'EditCardForm initialData');
  // initialData가 변경될 때 필드 업데이트
  useEffect(() => {
    const n = normalize(initialData);
    setName(n.name);
    setCompany(n.company);
    setPosition(n.position);
    setAddress(n.address);
    setEmail(n.email);
    setPhone(n.phone);
    setDesignType(n.designType);
  }, [initialData?.cardId, (initialData as any)?.cardId]);

  const handleSave = () => {
    if (!name) {
      console.warn('[EditCardForm] ⚠️ 이름을 입력해주세요');
      return;
    }

    const cardData = {
      ...initialData,
      name,
      company,
      position,
      address,
      email,
      phone,
      designType,
    };
    
    console.log('[EditCardForm] 명함 수정:', cardData);
    onSave(cardData);
  };

  const designs = getAllCardDesigns();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← 취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>명함 수정</Text>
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
              style={[
                styles.designButton,
                designType === design.id && styles.designButtonActive,
                { backgroundColor: design.bg },
              ]}
              onPress={() => setDesignType(design.id)}
            >
              <View />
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
