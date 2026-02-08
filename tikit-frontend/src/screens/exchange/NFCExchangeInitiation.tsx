import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import * as Location from 'expo-location';
import { ExchangeSession } from '@/app/state/app.types';
import { MyCardSummary } from '@/types/mycard';
import { createExchangeSession, confirmGroupExchange } from '@/services/exchange';
import { fetchWalletCardDetail } from '@/services/wallet';
import { nfcExchangeInitiationStyles as styles } from '@/styles/screens/exchange/nfcExchangeInitiation.styles';
import Toast from 'react-native-toast-message';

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

      // 위치 정보 가져오기
      let locationData = { lat: undefined as number | undefined, lng: undefined as number | undefined, addr: undefined as string | undefined };
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          locationData.lat = location.coords.latitude;
          locationData.lng = location.coords.longitude;

          // (선택) 역지오코딩으로 주소 가져오기
          const reverseGeocode = await Location.reverseGeocodeAsync({
            latitude: locationData.lat,
            longitude: locationData.lng
          });

          if (reverseGeocode && reverseGeocode.length > 0) {
            const addrInfo = reverseGeocode[0];
            // 주소 조합 (대한민국 포맷 기준)
            const addressParts = [
              addrInfo.region,
              addrInfo.city,
              addrInfo.district,
              addrInfo.street,
              addrInfo.name
            ].filter(part => part); // null/undefined 제거
            locationData.addr = addressParts.join(' ');
          }
        }
      } catch (locError) {
        console.log('Location fetch failed, proceeding without location:', locError);
        // 위치 실패해도 교환은 진행
      }

      // 임시: 실제로는 파트너 정보가 필요
      const payload = {
        partnerUserId: 3, // 실제 구현 시 파트너 ID 필요
        myCardId: myCardId || 6,
        partnerCardId: 3, // 실제 구현 시 파트너 명함 ID 필요
        lat: locationData.lat,
        lng: locationData.lng,
        placeAddr: locationData.addr
      };

      console.log('initializeSession request payload', payload);
      const newSessionResult = await createExchangeSession(
        accessToken,
        payload
      );

      console.log('initializeSession response', newSessionResult);

      if (newSessionResult.success && newSessionResult.data) {
        setSession(newSessionResult.data as any);
        setStep('waiting');
        setCountdown(30);
      } else {
        throw new Error(newSessionResult.message || '세션 생성에 실패했습니다');
      }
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
        Toast.show({
          type: 'error',
          text1: '상대방의 1회 코드를 입력해주세요',
        });
        return;
      }

      if (!accessToken) {
        throw new Error('로그인이 필요합니다');
      }

      setIsLoading(true);

      // 확정 API 호출
      const result = await confirmGroupExchange(accessToken, {
        code: partnerCode,
      });

      if (result.success && result.data) {
        // [FIX] 서버가 hostCardId만 돌려주므로, 상세 정보를 다시 조회해야 함
        const { hostCardId } = result.data;
        console.log('[GroupExchange] Confirmed, fetching host card:', hostCardId);

        const cardResult = await fetchWalletCardDetail(accessToken, hostCardId);
        if (cardResult.success && cardResult.data) {
          // [FIX] 서버 데이터에 교환 정보가 없을 수 있으므로 클라이언트 시간을 주입
          const finalCard = {
            ...cardResult.data,
            meetAt: cardResult.data.meetAt || new Date().toISOString(),
            meetPlaceName: cardResult.data.meetPlaceName || '그룹 교환',
            meetPlaceAddr: cardResult.data.meetPlaceAddr || '',
          };
          setPartnerCard(finalCard as unknown as Partial<MyCardSummary>);
          setStep('confirmed');
        } else {
          throw new Error('상대방 명함 정보를 불러오지 못했습니다.');
        }

      } else {
        throw new Error('교환 확정에 실패했습니다');
      }
    } catch (error: any) {
      console.error('교환 확정 실패:', error);
      Toast.show({
        type: 'error',
        text1: error?.message || '교환 확정에 실패했습니다',
      });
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
              <Text style={styles.cardName}>{myCard?.nickname || '사용자'}</Text>
              <Text style={styles.cardCompany}>
                {myCard?.organization || '회사명'}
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
              <Text style={styles.cardName}>{partnerCard.nickname}</Text>
              <Text style={styles.cardCompany}>{partnerCard.organization}</Text>
              <Text style={styles.cardPosition}>{partnerCard.position}</Text>
              {partnerCard.cardEmail && (
                <Text style={styles.cardEmail}>{partnerCard.cardEmail}</Text>
              )}
              {partnerCard.personPhone && (
                <Text style={styles.cardPhone}>{partnerCard.personPhone}</Text>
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
