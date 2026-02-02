import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { ExchangeSession } from '@/app/state/app.types';
import { MyCardSummary } from '@/types/mycard';
import { createExchangeSession, confirmGroupExchange } from '@/services/exchange';

interface NFCExchangeInitiationProps {
  myCardId: number | undefined;
  myCards: Partial<MyCardSummary>[];
  onCancel: () => void;
  onSuccess: (card: Partial<MyCardSummary>) => void;
  accessToken: string | null;
}

type ExchangeStep = 'initializing' | 'waiting' | 'confirmed' | 'error';

/**
 * NFC 교환 초기화 페이지
 * 1. 세션 생성 (POST /api/v1/exchange/sessions)
 * 2. 30초 대기 (NFC 태깅)
 * 3. 상대 1회 코드 입력
 * 4. 확정 (POST /api/v1/exchange/sessions/{sessionId}/confirm)
 */
export function NFCExchangeInitiation({
  myCardId,
  myCards,
  onCancel,
  onSuccess,
  accessToken,
}: NFCExchangeInitiationProps): React.ReactElement {
  const [step, setStep] = useState<ExchangeStep>('initializing');
  const [session, setSession] = useState<ExchangeSession | null>(null);
  const [countdown, setCountdown] = useState(30);
  const [partnerCode, setPartnerCode] = useState('');
  const [partnerCard, setPartnerCard] = useState<Partial<MyCardSummary> | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const myCard = myCards[0]; // 선택된 내 명함

  /**
   * 페이지 로드 시 자동으로 세션 생성 및 NFC 시작
   */
  useEffect(() => {
    initializeSession();
  }, []);

  /**
   * 30초 카운트다운
   */
  useEffect(() => {
    if (step !== 'waiting') return;

    if (countdown <= 0) {
      setStep('error');
      setErrorMessage('시간 초과. 다시 시도해주세요.');
      return;
    }

    const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, step]);

  /**
   * 교환 세션 생성
   */
  const initializeSession = async () => {
    try {
      if (!accessToken) {
        throw new Error('로그인이 필요합니다');
      }

      setIsLoading(true);

      // 임시: 실제로는 파트너 정보가 필요
      const payload = {
        partnerUserId: 3, // 실제 구현 시 파트너 ID 필요
        myCardId: myCardId || 6,
        partnerCardId: 3, // 실제 구현 시 파트너 명함 ID 필요
      };
      console.log('initializeSession request payload', payload);
      const newSession = await createExchangeSession(
        payload,
        accessToken
      );

      console.log('initializeSession response', newSession);

      setSession(newSession);
      setStep('waiting');
      setCountdown(30);
    } catch (error: any) {
      console.error('세션 생성 실패:', error);
      setStep('error');
      setErrorMessage(error?.message || '세션 생성에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 교환 확정
   */
  const handleConfirm = async () => {
    try {
      if (!session) {
        throw new Error('세션이 없습니다');
      }

      if (!partnerCode.trim()) {
        Alert.alert('오류', '상대방의 1회 코드를 입력해주세요');
        return;
      }

      if (!accessToken) {
        throw new Error('로그인이 필요합니다');
      }

      setIsLoading(true);

      // 확정 API 호출
      const result = await confirmGroupExchange(accessToken, {
        sessionId: session.sessionId,
        partnerCode: partnerCode,
      });

      if (result.success && result.data) {
        setPartnerCard(result.data as unknown as Partial<MyCardSummary>);
        setStep('confirmed');
      } else {
        throw new Error('교환 확정에 실패했습니다');
      }
    } catch (error: any) {
      console.error('교환 확정 실패:', error);
      Alert.alert('오류', error?.message || '교환 확정에 실패했습니다');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * 교환 완료
   */
  const handleComplete = () => {
    if (partnerCard) {
      onSuccess(partnerCard);
    }
  };

  // ============= 초기화 중 =============
  if (isLoading && step === 'initializing') {
    return (
      <View style={styles.container}>
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#1976d2" />
          <Text style={styles.loadingText}>세션을 생성 중입니다...</Text>
        </View>
      </View>
    );
  }

  // ============= myCardId 없음 =============
  if (!myCardId) {
    return (
      <View style={styles.container}>
        <View style={styles.errorContent}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorTitle}>오류</Text>
          <Text style={styles.errorMessage}>교환할 명함을 선택해주세요</Text>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
          >
            <Text style={styles.cancelButtonText}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ============= 오류 =============
  if (step === 'error') {
    return (
      <View style={styles.container}>
        <View style={styles.errorContent}>
          <Text style={styles.errorIcon}>❌</Text>
          <Text style={styles.errorTitle}>오류 발생</Text>
          <Text style={styles.errorMessage}>{errorMessage}</Text>
          <TouchableOpacity
            style={styles.button}
            onPress={() => {
              setStep('initializing');
              setErrorMessage('');
              initializeSession();
            }}
          >
            <Text style={styles.buttonText}>다시 시도</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
          >
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  // ============= 대기 중 =============
  if (step === 'waiting') {
    return (
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <View style={styles.content}>
          {/* 헤더 */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel}>
              <Text style={styles.backButton}>← 취소</Text>
            </TouchableOpacity>
            <Text style={styles.title}>명함 교환</Text>
            <View style={{ width: 50 }} />
          </View>

          {/* 내 명함 정보 */}
          <View style={styles.cardSection}>
            <Text style={styles.sectionLabel}>내 명함</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{myCard?.name || '사용자'}</Text>
              <Text style={styles.cardCompany}>
                {myCard?.company || '회사명'}
              </Text>
              <Text style={styles.cardPosition}>
                {myCard?.position || '직급'}
              </Text>
            </View>
          </View>

          {/* NFC 대기 영역 */}
          <View style={styles.nfcSection}>
            <View style={styles.nfcAnimation}>
              <Text style={styles.nfcIcon}>📱</Text>
            </View>
            <Text style={styles.nfcText}>휴대폰을 맞대세요</Text>
            <Text style={styles.nfcSubtext}>NFC 대기 중...</Text>
          </View>

          {/* 타이머 */}
          <View style={styles.timerSection}>
            <Text style={styles.timerLabel}>남은 시간</Text>
            <Text style={styles.timerValue}>{countdown}초</Text>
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

          {/* 상대방 1회 코드 입력 */}
          <View style={styles.codeSection}>
            <Text style={styles.codeLabel}>상대방의 1회 코드</Text>
            <TextInput
              style={styles.codeInput}
              placeholder="6자리 코드를 입력하세요"
              maxLength={6}
              value={partnerCode}
              onChangeText={setPartnerCode}
              editable={!isLoading}
            />
          </View>

          {/* 버튼 */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={handleConfirm}
              disabled={isLoading || !partnerCode.trim()}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>확인</Text>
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
      </KeyboardAvoidingView>
    );
  }

  // ============= 확정됨 - 상대 명함 표시 =============
  if (step === 'confirmed' && partnerCard) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          {/* 헤더 */}
          <View style={styles.header}>
            <Text style={styles.title}>교환 완료</Text>
          </View>

          {/* 성공 아이콘 */}
          <View style={styles.successIcon}>
            <Text style={styles.successText}>✅</Text>
          </View>

          {/* 상대방 명함 정보 */}
          <View style={styles.partnerSection}>
            <Text style={styles.sectionLabel}>상대방 명함</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardName}>{partnerCard.name}</Text>
              <Text style={styles.cardCompany}>{partnerCard.company}</Text>
              <Text style={styles.cardPosition}>{partnerCard.position}</Text>
              {partnerCard.email && (
                <Text style={styles.cardEmail}>{partnerCard.email}</Text>
              )}
              {partnerCard.phone && (
                <Text style={styles.cardPhone}>{partnerCard.phone}</Text>
              )}
            </View>
          </View>

          {/* 버튼 */}
          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.button, styles.confirmButton]}
              onPress={handleComplete}
            >
              <Text style={styles.buttonText}>확인</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={onCancel}
            >
              <Text style={styles.cancelButtonText}>취소</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  // 기본 빈 뷰 (모든 케이스가 return하므로 도달하지 않음)
  return <View style={styles.container} />;
}

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  errorContent: {
    flex: 1,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    marginBottom: 20,
  },
  backButton: {
    fontSize: 16,
    color: '#1976d2',
    fontWeight: '600' as const,
  },
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: '#000',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '600' as const,
    color: '#000',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#666',
    marginBottom: 20,
    textAlign: 'center' as const,
  },
  // Card Section
  cardSection: {
    marginBottom: 24,
  },
  partnerSection: {
    flex: 1,
    justifyContent: 'center' as const,
    marginBottom: 24,
  },
  sectionLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontWeight: '600' as const,
  },
  cardInfo: {
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 16,
  },
  cardName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: '#000',
    marginBottom: 4,
  },
  cardCompany: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  cardPosition: {
    fontSize: 13,
    color: '#999',
    marginBottom: 8,
  },
  cardEmail: {
    fontSize: 12,
    color: '#1976d2',
    marginTop: 4,
  },
  cardPhone: {
    fontSize: 12,
    color: '#1976d2',
    marginTop: 2,
  },
  // NFC Section
  nfcSection: {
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
    fontWeight: '600' as const,
    color: '#1976d2',
    marginBottom: 4,
  },
  nfcSubtext: {
    fontSize: 13,
    color: '#999',
  },
  // Timer Section
  timerSection: {
    marginBottom: 24,
  },
  timerLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
  },
  timerValue: {
    fontSize: 24,
    fontWeight: '700' as const,
    color: '#1976d2',
    marginBottom: 8,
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
  },
  // Code Section
  codeSection: {
    marginBottom: 24,
  },
  codeLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 8,
    fontWeight: '600' as const,
  },
  codeInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    textAlign: 'center' as const,
    letterSpacing: 2,
  },
  // Buttons
  buttons: {
    gap: 8,
  },
  button: {
    height: 48,
    borderRadius: 8,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  confirmButton: {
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
  // Success Icon
  successIcon: {
    alignItems: 'center' as const,
    marginVertical: 20,
  },
  successText: {
    fontSize: 48,
  },
};
