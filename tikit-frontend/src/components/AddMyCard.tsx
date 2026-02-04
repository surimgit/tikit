import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Modal } from 'react-native';
import { CreateCardModal } from '@/components/BusinessCard/CreateCardModal';
import { CreateCardForm } from '@/components/BusinessCard/CreateCardForm';
import { ScanModal } from '@/components/ScanModal';
import { createMyCard } from '@/services/mycard';
import { isSuccess } from '@/utils/http';
import { addMyCardStyles as styles } from '@/styles/components/cards/addMyCard.styles';
import type { MyCardCreateResponse } from '@/types/mycard';

type Mode = 'idle' | 'chooser' | 'manual' | 'scan';

interface AddMyCardProps {
  accessToken: string | null;
  onCreated?: (card: MyCardCreateResponse) => void;
}

export function AddMyCard({ accessToken, onCreated }: AddMyCardProps) {
  const [mode, setMode] = useState<Mode>('idle');
  const [draftCard, setDraftCard] = useState<any>(undefined);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const reset = () => {
    setMode('idle');
    setDraftCard(undefined);
  };

  const submitCard = async (card: any) => {
    // Debug: Check payload before sending
    console.log('[AddMyCard] Final Payload to Submit:', JSON.stringify(card, null, 2));

    console.log('[AddMyCard] 명함 저장 시작:', card);
    
    if (!accessToken) {
      console.error('[AddMyCard] accessToken이 없습니다');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const response = await createMyCard(accessToken, card);
      
      if (isSuccess(response)) {
        console.log('[AddMyCard] ✅ 명함 생성 성공:', response.data);
        onCreated?.(response.data);
        reset();
      } else {
        console.error('[AddMyCard] ⚠️ 명함 생성 실패:', response.message);
      }
    } catch (error) {
      console.error('[AddMyCard] 💥 오류:', error);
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

  const handleScanComplete = (scannedData: any) => {
    console.log('[AddMyCard] Scan Complete:', scannedData);
    
    // Scan modal now includes editing capability. 
    // If we have full data, save immediately.
    submitCard(scannedData);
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

      {mode === 'scan' && (
        <Modal animationType="slide" visible={true} onRequestClose={reset}>
             <ScanModal
               purpose="ADD_CARD"
               onClose={reset}
               onScanComplete={handleScanComplete}
             />
        </Modal>
      )}

      {mode === 'manual' && (
        <CreateCardForm
          initialData={draftCard}
          onSave={submitCard}
          onBack={reset}
        />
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

