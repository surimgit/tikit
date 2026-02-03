import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { findId } from '@/services/auth';
import { getStyles } from '@/styles/screens/auth/findIdScreen.styles';
import { isSuccess } from '@/utils/http';

interface FindIdPageProps {
  onBack: () => void;
}

export function FindIdPage({ onBack }: FindIdPageProps) {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const styles = getStyles();

  const handleFindId = async () => {
    if (!name || !phoneNumber) {
      console.warn('이름과 휴대폰 번호를 모두 입력해주세요');
      return;
    }

    if (phoneNumber.length < 10 || phoneNumber.length > 11) {
      console.warn('올바른 휴대폰 번호를 입력해주세요');
      return;
    }

    try {
      setIsLoading(true);
      const response = await findId({ name, phoneNumber });
      if (isSuccess(response)) {
        const masked = response.data.emailMasked;
        console.log('아이디 찾기 결과:', masked);
        onBack();
      }
      else {
        console.warn('아이디 찾기 실패:', response.message);
      }
    } catch (error: any) {
      console.error('아이디 찾기 실패:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Text style={styles.backButtonText}>← 돌아가기</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>아이디 찾기</Text>
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <Text style={styles.description}>
          가입 시 등록한 이름과 휴대폰 번호로{ '\n' }마스킹된 이메일을 안내드립니다.
        </Text>

        <View style={styles.form}>
          <Text style={styles.label}>이름</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="홍길동"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
          />

          <Text style={styles.label}>휴대폰 번호</Text>
          <TextInput
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            placeholder="01012345678"
            placeholderTextColor={styles.placeholder.color}
            style={styles.input}
            keyboardType="phone-pad"
            maxLength={11}
          />

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
            onPress={handleFindId}
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>{isLoading ? '조회 중...' : '아이디 찾기'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}
