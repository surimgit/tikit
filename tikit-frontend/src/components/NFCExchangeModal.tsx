<<<<<<< HEAD
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { BusinessCard } from '@/types';

interface NFCExchangeModalProps {
  session: any;
  partnerCard: Partial<BusinessCard>;
  onComplete: () => Promise<void> | void;
  onCancel: () => void;
}

export const NFCExchangeModal: React.FC<NFCExchangeModalProps> = ({ session, partnerCard, onComplete, onCancel }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>NFC 교환 (모의)</Text>
      <Text style={styles.text}>세션 ID: {String(session?.id || session || 'N/A')}</Text>
      <Text style={styles.text}>파트너: {partnerCard?.name || '알 수 없음'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity style={styles.button} onPress={() => { onComplete && onComplete(); }}>
          <Text style={styles.buttonText}>교환 완료</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.button, styles.cancel]} onPress={onCancel}>
          <Text style={styles.buttonText}>취소</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    margin: 24,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    elevation: 4,
  },
  title: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  text: { fontSize: 14, color: '#333', marginBottom: 6 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  button: { flex: 1, padding: 12, backgroundColor: '#007AFF', borderRadius: 8, alignItems: 'center', marginRight: 8 },
  cancel: { backgroundColor: '#999', marginRight: 0 },
  buttonText: { color: '#fff', fontWeight: '600' },
});
=======
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ExchangeSession } from '@/app/state/app.types';
import { BusinessCard } from '@/types/index';

interface NFCExchangeModalProps {
  session: ExchangeSession;
  partnerCard: Partial<BusinessCard>;
  onComplete: () => Promise<void>;
  onCancel: () => void;
  isLoading?: boolean;
}

/**
 * NFC 교환 모달 (View 컴포넌트)
 * - 30초 카운트다운
 * - "핸드폰을 맞대세요" 메시지
 * - 이중 모달 방지: Modal 컴포넌트 없음 (AppModals에서만 Modal 렌더링)
 */
export function NFCExchangeModal({
  session,
  partnerCard,
  onComplete,
  onCancel,
  isLoading = false,
}: NFCExchangeModalProps): React.ReactElement {
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // 30초 초과: 자동 취소
          onCancel();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [onCancel]);

  const handleComplete = async () => {
    try {
      await onComplete();
    } catch (error) {
      console.error('NFC 교환 완료 에러:', error);
    }
  };

  return (
    <View style={styles.container}>
      {/* 배경 흐림 처리 */}
      <View style={styles.backdrop} />

      {/* 모달 콘텐츠 */}
      <View style={styles.content}>
        {/* 헤더 */}
        <View style={styles.header}>
          <Text style={styles.title}>명함 교환</Text>
          <TouchableOpacity onPress={onCancel} disabled={isLoading}>
            <Text style={styles.closeButton}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* 파트너 정보 */}
        <View style={styles.partnerInfo}>
          <Text style={styles.partnerName}>{partnerCard.name || '파트너'}</Text>
          <Text style={styles.partnerCompany}>
            {partnerCard.company || '회사명 없음'}
          </Text>
        </View>

        {/* NFC 애니메이션 영역 */}
        <View style={styles.nfcArea}>
          <View style={styles.nfcAnimation}>
            <Text style={styles.nfcIcon}>📱</Text>
          </View>
          <Text style={styles.nfcText}>핸드폰을 맞대세요</Text>
        </View>

        {/* 세션 정보 */}
        <View style={styles.sessionInfo}>
          <View style={styles.codeContainer}>
            <Text style={styles.codeLabel}>내 1회 코드</Text>
            <Text style={styles.code}>{session.myOneTimeCode}</Text>
          </View>
        </View>

        {/* 카운트다운 */}
        <View style={styles.timerContainer}>
          <Text style={styles.timerText}>{countdown}초</Text>
          <View style={styles.timerBar}>
            <View
              style={[
                styles.timerFill,
                {
                  width: `${(countdown / 30) * 100}%` as any,
                },
              ]}
            />
          </View>
        </View>

        {/* 버튼 영역 */}
        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.button, styles.completeButton]}
            onPress={handleComplete}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>교환 완료</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
            disabled={isLoading}
          >
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = {
  container: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  backdrop: {
    position: 'absolute' as const,
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  content: {
    width: '85%' as any,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    zIndex: 1,
    shadowColor: '#000' as const,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  } as any,
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#000',
  },
  closeButton: {
    fontSize: 24,
    color: '#999',
    padding: 4,
  },
  partnerInfo: {
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  partnerName: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#000',
    marginBottom: 4,
  },
  partnerCompany: {
    fontSize: 13,
    color: '#666',
  },
  nfcArea: {
    alignItems: 'center' as const,
    marginVertical: 24,
  },
  nfcAnimation: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#e3f2fd',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
    marginBottom: 12,
  },
  nfcIcon: {
    fontSize: 40,
  },
  nfcText: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#1976d2',
  },
  sessionInfo: {
    backgroundColor: '#fafafa',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  codeContainer: {
    alignItems: 'center' as const,
  },
  codeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  code: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#1976d2',
    letterSpacing: 2,
  },
  timerContainer: {
    marginBottom: 16,
  },
  timerText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: '#666',
    marginBottom: 8,
    textAlign: 'center' as const,
  },
  timerBar: {
    height: 4,
    backgroundColor: '#eee',
    borderRadius: 2,
    overflow: 'hidden' as const,
  },
  timerFill: {
    height: 4,
    backgroundColor: '#1976d2',
  } as any,
  buttons: {
    gap: 8,
  },
  button: {
    height: 44,
    borderRadius: 8,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  completeButton: {
    backgroundColor: '#1976d2',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#fff',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600' as const,
    color: '#666',
  },
};
>>>>>>> 838eef42befd5806db6d9adbba889ad94f882943
