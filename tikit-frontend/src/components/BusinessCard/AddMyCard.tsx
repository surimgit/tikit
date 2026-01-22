import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { BusinessCard } from '@/types';
import { CreateCardModal } from './CreateCardModal';
import { CreateCardForm } from './CreateCardForm';
import { CardScanner } from './CardScanner';
import { API_BASE_URL } from '@/config/api';
import { addMyCardStyles as styles } from '@/styles/addMyCard.styles';

type Mode = 'idle' | 'chooser' | 'manual' | 'scan';

interface AddMyCardProps {
  accessToken?: string;
  onCreated?: (card: BusinessCard) => void;
}

export function AddMyCard({ accessToken, onCreated }: AddMyCardProps) {
  const [mode, setMode] = useState<Mode>('idle');
  const [draftCard, setDraftCard] = useState<Partial<BusinessCard> | undefined>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reset = () => {
    setMode('idle');
    setDraftCard(undefined);
  };

  const submitCard = async (card: Partial<BusinessCard>) => {
    console.log('명함 저장 시작:', card);
    
    if (!accessToken) {
      console.error('accessToken이 없습니다');
      Alert.alert('로그인이 필요합니다', '명함을 추가하려면 먼저 로그인해주세요.');
      return;
    }
    
    console.log('사용 중인 accessToken:', accessToken.substring(0, 20) + '...');
    
    if (!API_BASE_URL) {
      console.error('API_BASE_URL이 설정되지 않았습니다');
      Alert.alert('API 설정을 찾을 수 없습니다', 'EXPO_PUBLIC_API_BASE를 설정해주세요.');
      return;
    }

    console.log('API 엔드포인트:', `${API_BASE_URL}/api/v1/my-cards`);
    
    setIsSubmitting(true);
    try {
      const payload = JSON.stringify(card);
      console.log('요청 본문:', payload);
      
      const response = await fetch(`${API_BASE_URL}/api/v1/my-cards`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: payload,
      });

      console.log('API 응답 상태:', response.status);
      
      if (response.status === 401) {
        const message = await response.text();
        console.error('인증 오류:', message);
        throw new Error(message || '인증이 만료되었습니다. 다시 로그인해주세요.');
      }

      if (!response.ok) {
        const message = await response.text();
        console.error(`API 오류 (${response.status}):`, message);
        throw new Error(`명함 추가 실패 (${response.status}): ${message || '알 수 없는 오류'}`);
      }

      const jsonData = await response.json();
      console.log('API 응답 데이터:', jsonData);
      
      // 백엔드가 { data: {...} } 형식으로 감싸서 반환하는 경우 처리
      const savedCard: BusinessCard = jsonData.data || jsonData;
      console.log('매핑된 저장 명함:', savedCard);
      
      Alert.alert('완료', '내 명함이 추가되었습니다.');
      onCreated?.(savedCard);
      reset();
    } catch (error) {
      const message = error instanceof Error ? error.message : '오류가 발생했습니다.';
      console.error('명함 생성 오류 (상세):', error);
      Alert.alert('실패', message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectManual = () => {
    setDraftCard(undefined);
    setMode('manual');
  };

  const handleSelectScan = () => {
    setMode('scan');
  };

  const handleScanComplete = (card: Partial<BusinessCard>) => {
    setDraftCard(card);
    setMode('manual');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>내 명함 추가</Text>
        <Text style={styles.subtitle}>직접 입력하거나 스캔해서 저장하세요.</Text>
        <View style={styles.actions}>
          <TouchableOpacity style={styles.button} onPress={() => setMode('chooser')}>
            <Text style={styles.buttonText}>명함 추가</Text>
          </TouchableOpacity>
        </View>
      </View>

      {mode === 'chooser' && (
        <CreateCardModal
          onSelectScan={handleSelectScan}
          onSelectManual={handleSelectManual}
          onClose={reset}
        />
      )}

      {mode === 'manual' && (
        <CreateCardForm
          initialData={draftCard}
          onSave={submitCard}
          onBack={reset}
        />
      )}

      {mode === 'scan' && (
        <CardScanner onScanComplete={handleScanComplete} onClose={reset} />
      )}

      {isSubmitting && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>저장 중...</Text>
        </View>
      )}
    </View>
  );
}

