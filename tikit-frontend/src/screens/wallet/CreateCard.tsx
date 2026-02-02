import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { BusinessCard } from '@/types';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/components/createCardForm.styles';

const styles = createCardFormStyles;

interface CreateCardProps {
  onSave: (card: Partial<BusinessCard>) => void;
  onBack: () => void;
  userInfo?: Partial<BusinessCard>; // 사용자 정보 (선택사항)
  initialData?: Partial<BusinessCard>; // 스캔 결과 등 초기 데이터
}

export function CreateCard({ onSave, onBack, userInfo, initialData }: CreateCardProps) {
  // 명함 정보 입력필드 (initialData > userInfo 우선순위로 초기화)
  const [name, setName] = useState(initialData?.name || userInfo?.name || '');
  const [company, setCompany] = useState(initialData?.company || '');
  const [position, setPosition] = useState(initialData?.position || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [designType, setDesignType] = useState<CardDesignType>((initialData?.designType as CardDesignType) || 'blue');

  const handleSave = () => {
    if (!name.trim()) {
      Alert.alert('입력 오류', '이름을 입력해주세요.');
      return;
    }

    const cardData: Partial<BusinessCard> = {
      name: name.trim(),
      company: company.trim(),
      position: position.trim(),
      email: email.trim(),
      phone: phone.trim(),
      designType,
    };

    onSave(cardData);
  };

  const designs = getAllCardDesigns();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backText}>← 취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>명함 만들기</Text>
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
              <Text
                style={[
                  styles.designLabel,
                  designType === design.id && styles.designLabelActive,
                ]}
              >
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
