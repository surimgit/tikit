import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Modal } from 'react-native';
import { BusinessCard, CardCategory } from '../types';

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
  const [category, setCategory] = useState<CardCategory>(initialData?.category || 'work'); // 명함 카테고리

  const handleSave = () => {
    if (!name) {
      alert('이름을 입력해주세요');
      return;
    }

    onSave({
      name,
      company,
      position,
      email,
      phone,
      category,
    });
  };

  const categories: { value: CardCategory; label: string; emoji: string }[] = [
    { value: 'work', label: '직장', emoji: '💼' },
    { value: 'school', label: '학교', emoji: '🎓' },
    { value: 'club', label: '동아리', emoji: '⚽' },
    { value: 'game', label: '게임', emoji: '🎮' },
  ];

  return (
    <Modal visible={true} animationType="slide">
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
          <Text style={styles.label}>카테고리</Text>
          <View style={styles.categoryGrid}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.value}
                style={[
                  styles.categoryButton,
                  category === cat.value && styles.categoryButtonActive,
                ]}
                onPress={() => setCategory(cat.value)}
              >
                <Text style={styles.categoryEmoji}>{cat.emoji}</Text>
                <Text style={[
                  styles.categoryLabel,
                  category === cat.value && styles.categoryLabelActive,
                ]}>
                  {cat.label}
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#111827' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
  },
  backButton: { padding: 8 },
  backText: { color: '#9CA3AF', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 18, fontWeight: 'bold', color: '#FFFFFF' },
  saveButton: { padding: 8 },
  saveText: { color: '#3B82F6', fontSize: 16, fontWeight: '600' },
  form: { flex: 1, padding: 20 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
    marginBottom: 8,
    marginTop: 16,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 8,
  },
  categoryButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  categoryButtonActive: {
    borderColor: '#3B82F6',
    backgroundColor: '#1E3A8A',
  },
  categoryEmoji: { fontSize: 32 },
  categoryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CA3AF',
  },
  categoryLabelActive: {
    color: '#FFFFFF',
  },
  input: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#374151',
  },
});
