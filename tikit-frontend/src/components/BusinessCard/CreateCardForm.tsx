import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { BusinessCard } from '@/types';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/components/createCardForm.styles';

const styles = createCardFormStyles;
interface CreateCardFormProps {
  initialData?: Partial<BusinessCard>;
  onSave: (card: Partial<BusinessCard>) => void;
  onBack: () => void;
}

export function CreateCardForm({ initialData, onSave, onBack }: CreateCardFormProps) {
  // 명함 정보 입력필드
  const [name, setName] = useState(initialData?.name || ''); // 이름
  const [company, setCompany] = useState(initialData?.company || ''); // 회사
  const [position, setPosition] = useState(initialData?.position || ''); // 직책
  const [email, setEmail] = useState(initialData?.email || ''); // 이메일
  const [phone, setPhone] = useState(initialData?.phone || ''); // 전화번호
  const [designType, setDesignType] = useState<CardDesignType>(initialData?.designType || 'blue'); // 카드 디자인

  const handleSave = () => {
    console.log('CreateCardForm handleSave 호출됨');
    console.log('입력된 데이터:', { name, company, position, email, phone, designType });
    
    if (!name) {
      console.log('이름이 없어서 저장 불가');
      alert('이름을 입력해주세요');
      return;
    }

    const cardData = {
      name,
      company,
      position,
      email,
      phone,
      designType,
    };
    
    console.log('onSave 콜백 호출:', cardData);
    onSave(cardData);
  };

  const designs = getAllCardDesigns();

  return (
    <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onBack} style={styles.backButton}>
            <Text style={styles.backText}>← 취소</Text>
          </TouchableOpacity>
          <Text style={styles.title}>{initialData?.id ? '내 명함 수정' : '명함 만들기'}</Text>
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
                <Text style={styles.designEmoji}>{design.emoji}</Text>
                <Text style={[
                  styles.designLabel,
                  designType === design.id && styles.designLabelActive,
                ]}>
                  {design.label}
                </Text>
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

