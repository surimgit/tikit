import React, { useEffect, useState, useRef } from 'react';
import { Modal, View, Text, TouchableOpacity, Platform, Alert, Linking, NativeModules } from 'react-native';
import NfcManager, { NfcTech } from 'react-native-nfc-manager';
import { nfcExchangeStyles as styles } from '@/styles/nfcExchange.styles';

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
        Alert.alert(
          'NFC 활성화 필요',
          '명함 교환 기능을 사용하려면 NFC를 활성화해야 합니다.',
          [
            {
              text: '설정 열기',
              onPress: () => {
                if (Platform.OS === 'android') {
                  NfcManager.goToNfcSetting?.().catch(() => Linking.openSettings());
                }
              },
            },
            { text: '취소', onPress: onCancel },
          ]
        );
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
   * Reader Mode: IsoDep로 APDU 질의해서 peerToken 수신 (1회 시도)
   */
  const activateReaderMode = async () => {
    try {
      // IsoDep 기술 요청 (1초 내 태그 감지 못 하면 조용히 리턴)
      await Promise.race([
        NfcManager.requestTechnology(NfcTech.IsoDep, {
          alertMessage: '휴대폰을 맞대세요 (Reader)',
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Reader mode timeout')), 1000)),
      ]);

      const tag = await NfcManager.getTag();
      console.log('[NFC] tag:', tag);

      const AID = 'F0010203040506';
      const selectCommand = [0x00, 0xA4, 0x04, 0x00, 0x07, ...AID.match(/.{2}/g)!.map(h => parseInt(h, 16)), 0x00];
      await NfcManager.isoDepHandler.transceive(selectCommand);

      const getDataCommand = [0x00, 0xCA, 0x00, 0x00, 0x00];
      const dataResponse = await NfcManager.isoDepHandler.transceive(getDataCommand);

      if (dataResponse.length < 2) return;

      const statusBytes = dataResponse.slice(-2);
      const isSuccess = statusBytes[0] === 0x90 && statusBytes[1] === 0x00;
      if (!isSuccess) return;

      const payload = dataResponse.slice(0, -2);
      const peerToken = String.fromCharCode(...payload);

      if (peerToken && isActiveRef.current && !isProcessingRef.current) {
        isProcessingRef.current = true; // 중복 호출 방지
        isActiveRef.current = false;    // 성공 시 세션 종료
        await onPeerToken(peerToken);
        setStatus('done');
      }
    } catch (e: any) {
      if (e?.message === 'Reader mode timeout') {
        // 타임아웃은 정상: 사용자가 다시 "Reader 재시도" 누르면 됨
        return;
      }
      // cancel 포함한 기타 오류는 조용히 무시하거나 필요 시 error로 표기
      if (!e?.message?.includes('cancel')) {
        console.warn('[NFC] Reader 모드 오류:', e?.message || e);
      }
    } finally {
      // requestTechnology가 걸린 상태일 수 있어서 정리
      await cancelSession();
    }
  };

  /**
   * HCE Mode: 네이티브 HCE 서비스에 토큰 전달 (대기 모드)
   */
  const activateHCEMode = async () => {
    try {
      if (Platform.OS === 'android' && NativeModules.HceModule) {
        await NativeModules.HceModule.setTokenData(myToken);
      }
      // HCE는 대기 상태라 추가 동작 없음
    } catch (e: any) {
      console.warn('[NFC] HCE 모드 오류:', e?.message || e);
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
                <Text style={styles.hint}>상대방 데이터 읽는 중... (필요하면 재시도)</Text>
              </>
            )}

            {status === 'hce' && (
              <>
                <Text style={styles.statusText}>📱 HCE Mode</Text>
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
