import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { BusinessCard } from '@/types';
import { CardDesignType, getAllCardDesigns } from '@/utils/cardDesign';
import { createCardFormStyles } from '@/styles/createCardForm.styles';

const styles = createCardFormStyles;

interface CreateCardProps {
  onSave: (card: Partial<BusinessCard>) => void;
  onBack: () => void;
  userInfo?: any; // 사용자 정보 (선택사항)
}

export function CreateCard({ onSave, onBack, userInfo }: CreateCardProps) {
  // 명함 정보 입력필드 (사용자 정보로 초기화)
  const [name, setName] = useState(userInfo?.name || userInfo?.nickname || '');
  const [company, setCompany] = useState('');
  const [position, setPosition] = useState('');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [phone, setPhone] = useState(userInfo?.phoneNumber || '');
  const [designType, setDesignType] = useState<CardDesignType>('blue');

  const handleSave = () => {
    if (!name) {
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
