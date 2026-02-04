import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform, Linking, NativeModules } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import NfcManager, { Ndef, NfcTech } from 'react-native-nfc-manager';
import { nfcExchangeStyles as styles } from '@/styles/screens/exchange/nfcExchange.styles';

interface NFCExchangeProps {
  visible: boolean;
  myToken: string;
  onPeerToken: (token: string) => Promise<void> | void;
  onCancel: () => void;
}

export function NFCExchange({
  visible,
  myToken,
  onPeerToken,
  onCancel,
}: NFCExchangeProps) {
  const [status, setStatus] = useState<'idle' | 'waiting' | 'reader' | 'hce' | 'done' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [currentRole, setCurrentRole] = useState<'reader' | 'hce' | null>(null);
  const [nfcEnabled, setNfcEnabled] = useState<boolean | null>(null);

  const isActiveRef = useRef(false);
  const isProcessingRef = useRef(false); // onPeerToken 중복 호출 방지

  useEffect(() => {
    NfcManager.start()
      .then(() => checkNFCStatus())
      .catch((err) => setError('NFC 초기화 실패: ' + (err?.message || '알 수 없는 오류')));
  }, []);

  const checkNFCStatus = async () => {
    try {
      const isSupported = await NfcManager.isSupported();
      console.log('[NFC] 지원 여부:', isSupported);

      const isEnabled = await NfcManager.isEnabled();
      console.log('[NFC] 활성화 상태:', isEnabled);
      setNfcEnabled(isEnabled);

      if (!isEnabled) {
        setError('NFC가 비활성화되어 있습니다');
        console.warn('[NFC] ⚠️ NFC 활성화 필요 - 설정에서 활성화하세요');
        if (Platform.OS === 'android') {
          NfcManager.goToNfcSetting?.().catch(() => Linking.openSettings());
        }
      }
    } catch (err) {
      console.warn('[NFC] 상태 확인 실패:', err);
    }
  };

  useEffect(() => {
    if (visible) {
      isActiveRef.current = true;
      setStatus('waiting');
      setError(null);
      setCurrentRole(null); // 역할 선택 대기
      // visible 켜질 때 NFC 상태 재확인
      checkNFCStatus();
    } else {
      stopSession();
    }

    return () => {
      stopSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  const cancelSession = async () => {
    try {
      await NfcManager.cancelTechnologyRequest();
    } catch {
      // ignore
    }
  };

  const stopSession = async () => {
    isActiveRef.current = false;
    await cancelSession();
    setStatus('idle');
    setError(null);
    setCurrentRole(null);
    isProcessingRef.current = false;
  };

  const handleSelectRole = async (role: 'reader' | 'hce') => {
    if (!isActiveRef.current) return;

    // 역할 변경 시 기존 세션 정리
    await cancelSession();

    setError(null);
    setCurrentRole(role);
    await switchToRole(role);
  };

  const switchToRole = async (role: 'reader' | 'hce') => {
    if (!isActiveRef.current) return;

    try {
      if (role === 'reader') {
        setStatus('reader');
        console.log('[NFC] 👁️ Reader 모드 시작');
        await activateReaderMode(); // 1회 시도(타임아웃이면 그냥 복귀)
      } else {
        setStatus('hce');
        console.log('[NFC] 📤 HCE 모드 시작');
        await activateHCEMode();
      }
    } catch (e: any) {
      if (!e?.message?.includes('cancel') && isActiveRef.current) {
        console.error('[NFC] ❌ 역할 전환 오류:', e);
        setError('NFC 오류: ' + (e?.message || '알 수 없는 오류'));
        setStatus('error');
      }
    }
  };

  /**
   * Reader Mode: IsoDep로 APDU 질의해서 peerToken 수신 (자동 재시도)
   */
  const activateReaderMode = async () => {
    const MAX_RETRIES = 10; // 최대 10번 재시도
    let retryCount = 0;

    while (isActiveRef.current && retryCount < MAX_RETRIES) {
      try {
        console.log(`[NFC] Reader 모드 시도 ${retryCount + 1}/${MAX_RETRIES}`);
        
        // IsoDep 기술 요청 (5초 타임아웃으로 증가)
        await Promise.race([
          NfcManager.requestTechnology(NfcTech.IsoDep, {
            alertMessage: '휴대폰을 맞대세요 (Reader)',
          }),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Reader mode timeout')), 5000)
          ),
        ]);

        const tag = await NfcManager.getTag();
        console.log('[NFC] 태그 감지:', tag);

        const AID = 'F0010203040506';
        const selectCommand = [0x00, 0xA4, 0x04, 0x00, 0x07, ...AID.match(/.{2}/g)!.map(h => parseInt(h, 16)), 0x00];
        
        console.log('[NFC] SELECT AID 전송 중...');
        const selectResponse = await NfcManager.isoDepHandler.transceive(selectCommand);
        console.log('[NFC] SELECT 응답:', selectResponse);

        const getDataCommand = [0x00, 0xCA, 0x00, 0x00, 0x00];
        console.log('[NFC] GET DATA 전송 중...');
        const dataResponse = await NfcManager.isoDepHandler.transceive(getDataCommand);
        console.log('[NFC] GET DATA 응답:', dataResponse);

        if (dataResponse.length < 2) {
          console.warn('[NFC] 응답 길이 부족:', dataResponse.length);
          throw new Error('응답 데이터 없음');
        }

        const statusBytes = dataResponse.slice(-2);
        const isSuccess = statusBytes[0] === 0x90 && statusBytes[1] === 0x00;
        
        if (!isSuccess) {
          console.warn('[NFC] 상태 바이트 실패:', statusBytes);
          throw new Error(`APDU 오류: ${statusBytes[0].toString(16)} ${statusBytes[1].toString(16)}`);
        }

        const payload = dataResponse.slice(0, -2);
        const peerToken = String.fromCharCode(...payload);
        console.log('[NFC] ✅ Peer Token 수신:', peerToken);

        if (peerToken && isActiveRef.current && !isProcessingRef.current) {
          isProcessingRef.current = true; // 중복 호출 방지
          isActiveRef.current = false;    // 성공 시 세션 종료
          await onPeerToken(peerToken);
          setStatus('done');
          return; // 성공 시 루프 종료
        }
      } catch (e: any) {
        retryCount++;
        
        if (e?.message === 'Reader mode timeout') {
          console.log(`[NFC] Reader 타임아웃 (${retryCount}/${MAX_RETRIES}) - 재시도 중...`);
          await cancelSession();
          await new Promise(resolve => setTimeout(resolve, 300)); // 300ms 대기 후 재시도
          continue;
        }
        
        if (e?.message?.includes('cancel')) {
          console.log('[NFC] 사용자가 취소함');
          return;
        }
        
        // 기타 오류
        console.error('[NFC] Reader 오류:', e?.message || e);
        await cancelSession();
        await new Promise(resolve => setTimeout(resolve, 500)); // 500ms 대기 후 재시도
      }
    }

    // 최대 재시도 횟수 도달
    if (retryCount >= MAX_RETRIES && isActiveRef.current) {
      setError('태그 읽기 실패: 휴대폰을 더 가까이 대주세요');
      console.warn('[NFC] Reader 모드 최대 재시도 횟수 도달');
    }

    await cancelSession();
  };

  /**
   * HCE Mode: 네이티브 HCE 서비스에 토큰 전달 (대기 모드)
   */
  const activateHCEMode = async () => {
    try {
      if (Platform.OS === 'android' && NativeModules.HceModule) {
        console.log('[NFC] HCE 모드 활성화 중, 토큰:', myToken);
        await NativeModules.HceModule.setTokenData(myToken);
        console.log('[NFC] ✅ HCE 토큰 설정 완료');
      } else {
        console.warn('[NFC] HCE 모듈을 사용할 수 없음');
        setError('HCE 모드를 사용할 수 없습니다');
      }
      // HCE는 대기 상태라 추가 동작 없음
    } catch (e: any) {
      console.error('[NFC] HCE 모드 오류:', e?.message || e);
      setError('HCE 활성화 실패: ' + (e?.message || '알 수 없는 오류'));
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>NFC 교환 준비</Text>
            <Text style={styles.subtitle}>휴대폰 상단을 서로 가까이 대서 토큰을 교환하세요</Text>
            <Text style={styles.subtitle}>내 토큰: {myToken}</Text>
          </View>

          <View style={styles.statusBox}>
            {status === 'waiting' && (
              <>
                <Text style={styles.statusText}>역할을 선택하세요</Text>
                <Text style={styles.hint}>한 쪽은 Reader, 한 쪽은 HCE로 맞춰야 합니다</Text>
              </>
            )}

            {status === 'reader' && (
              <>
                <Text style={styles.statusText}>📖 Reader Mode</Text>
                <Text style={styles.hint}>상대방의 휴대폰 뒷면을 가까이 대세요...</Text>
                <Text style={styles.hint}>자동으로 최대 10번 재시도합니다</Text>
              </>
            )}

            {status === 'hce' && (
              <>
                <Text style={styles.statusText}>📱 HCE Mode</Text>
                <Text style={styles.hint}>휴대폰 뒷면을 상대방에게 가까이 대세요</Text>
                <Text style={styles.hint}>내 데이터 전송 대기 중...</Text>
              </>
            )}

            {status === 'done' && (
              <>
                <Text style={styles.statusText}>✅ 교환 완료!</Text>
                <Text style={styles.hint}>명함이 추가되었습니다</Text>
              </>
            )}

            {error && (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>⚠️ 문제 발생</Text>
                <Text style={styles.errorMessage}>{error}</Text>
              </View>
            )}

            {/* 수동 역할 선택 버튼 */}
            {status !== 'done' && (
              <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                <TouchableOpacity
                  style={[styles.cancelButton, { flex: 1 }]}
                  onPress={() => handleSelectRole('reader')}
                >
                  <Text style={styles.cancelText}>Reader 선택/재시도</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.cancelButton, { flex: 1 }]}
                  onPress={() => handleSelectRole('hce')}
                >
                  <Text style={styles.cancelText}>HCE 선택</Text>
                </TouchableOpacity>
              </View>
            )}

            <View style={styles.debugInfo}>
              <Text style={styles.debugText}>
                현재 역할: {currentRole ? (currentRole === 'reader' ? '👁️ Reader' : '📤 HCE') : '선택 전'}
              </Text>
              <Text style={styles.debugText}>
                {nfcEnabled === true ? '✅ NFC: 활성화' : nfcEnabled === false ? '❌ NFC: 비활성화' : '⏳ NFC: 확인 중'}
              </Text>
            </View>

            <Text style={styles.hint}>
              {Platform.OS === 'android' ? '설정 > 연결 > NFC에서 활성화할 수 있습니다' : 'iPhone NFC 설정 확인'}
            </Text>
          </View>

          <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
            <Text style={styles.cancelText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
