import { useEffect, useState, useCallback } from 'react';
import NfcManager, { NfcTech, Ndef, NfcEvents } from 'react-native-nfc-manager';
import { Platform } from 'react-native';

export interface NfcTag {
  id: string;
  techTypes: string[];
  ndefMessage?: any[];
}

export interface P2PMessage {
  id: string;
  data: string;
  timestamp: number;
  deviceName?: string;
}

export interface PeerState {
  messageStatus: 'idle' | 'sending' | 'sent' | 'receiving' | 'received';
  lastSentMessage?: string;
}

export const useNFC = () => {
  const [isSupported, setIsSupported] = useState<boolean>(false);
  const [isEnabled, setIsEnabled] = useState<boolean>(false);
  const [tag, setTag] = useState<NfcTag | null>(null);
  const [isReading, setIsReading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isPeerMode, setIsPeerMode] = useState<boolean>(false);
  const [peerMessage, setPeerMessage] = useState<P2PMessage | null>(null);
  const [peerMessages, setPeerMessages] = useState<P2PMessage[]>([]);
  const [peerStatus, setPeerStatus] = useState<PeerState>({
    messageStatus: 'idle',
  });

  // NFC 초기화 및 지원 여부 확인
  useEffect(() => {
    const initNfc = async () => {
      if (Platform.OS !== 'android') {
        setError('NFC is only supported on Android');
        return;
      }

      try {
        // NFC Manager 인스턴스 확인
        if (!NfcManager) {
          setError('NFC Manager not available');
          return;
        }

        // NFC 지원 여부 확인
        let supported = false;
        try {
          supported = await NfcManager.isSupported();
        } catch (err) {
          console.error('isSupported error:', err);
          supported = false;
        }

        setIsSupported(supported);

        if (supported) {
          try {
            // NFC Manager 시작
            await NfcManager.start().catch(() => {
              // start()가 실패해도 계속 진행 (이미 시작되었을 수 있음)
            });

            // NFC 활성화 상태 확인
            let enabled = false;
            try {
              enabled = await NfcManager.isEnabled();
            } catch (err) {
              console.error('isEnabled error:', err);
              enabled = false;
            }

            setIsEnabled(enabled);
          } catch (err) {
            console.error('NFC start error:', err);
            setIsEnabled(false);
          }
        }
      } catch (err) {
        console.error('NFC initialization error:', err);
        setError('Failed to initialize NFC');
        setIsSupported(false);
        setIsEnabled(false);
      }
    };

    initNfc();

    return () => {
      cleanUp();
    };
  }, []);

  // NFC 정리
  const cleanUp = async () => {
    try {
      if (!NfcManager) return;
      
      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (err) {
        // 에러 무시 (이미 취소되었을 수 있음)
      }

      try {
        await NfcManager.unregisterTagEvent();
      } catch (err) {
        // 에러 무시 (등록되지 않았을 수 있음)
      }
    } catch (err) {
      console.error('NFC cleanup error:', err);
    }
  };

  // NFC 태그 읽기 시작
  const startReading = useCallback(async () => {
    if (!isSupported || !isEnabled) {
      setError('NFC is not supported or enabled');
      return;
    }

    if (!NfcManager) {
      setError('NFC Manager not available');
      return;
    }

    try {
      setIsReading(true);
      setError(null);
      setTag(null);

      // NFC 태그 발견 대기
      try {
        await NfcManager.registerTagEvent();
      } catch (err) {
        console.warn('Register tag event error:', err);
      }

      // NDEF 기술 요청
      try {
        await NfcManager.requestTechnology(NfcTech.Ndef);
      } catch (err) {
        console.warn('Request technology error:', err);
        setError('Failed to connect to NFC tag');
        return;
      }

      // 태그 정보 읽기
      try {
        const tagData = await NfcManager.getTag();
        
        if (tagData) {
          const nfcTag: NfcTag = {
            id: tagData.id || '',
            techTypes: tagData.techTypes || [],
            ndefMessage: tagData.ndefMessage || []
          };
          setTag(nfcTag);
        }
      } catch (err) {
        console.warn('Get tag error:', err);
        setError('Failed to read tag data');
      }

      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (err) {
        console.warn('Cancel technology error:', err);
      }
    } catch (err) {
      console.error('NFC reading error:', err);
      setError('Failed to read NFC tag');
    } finally {
      setIsReading(false);
    }
  }, [isSupported, isEnabled]);

  // NFC 태그 읽기 중지
  const stopReading = useCallback(async () => {
    try {
      if (!NfcManager) return;

      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (err) {
        console.warn('Cancel technology error:', err);
      }

      try {
        await NfcManager.unregisterTagEvent();
      } catch (err) {
        console.warn('Unregister event error:', err);
      }

      setIsReading(false);
    } catch (err) {
      console.error('Stop reading error:', err);
    }
  }, []);

  // NFC 태그에 텍스트 쓰기
  const writeText = useCallback(async (text: string) => {
    if (!isSupported || !isEnabled) {
      setError('NFC is not supported or enabled');
      return false;
    }

    if (!NfcManager) {
      setError('NFC Manager not available');
      return false;
    }

    try {
      setError(null);

      // NFC 태그 발견 대기
      try {
        await NfcManager.requestTechnology(NfcTech.Ndef);
      } catch (err) {
        console.error('Request technology error:', err);
        setError('Failed to connect to NFC tag');
        return false;
      }

      // NDEF 메시지 생성
      try {
        const bytes = Ndef.encodeMessage([Ndef.textRecord(text)]);

        if (bytes) {
          await NfcManager.ndefHandler.writeNdefMessage(bytes);
          console.log('Successfully wrote to NFC tag');
          return true;
        }

        return false;
      } catch (err) {
        console.error('Write error:', err);
        setError('Failed to write to NFC tag');
        return false;
      }
    } catch (err) {
      console.error('NFC writing error:', err);
      setError('Failed to write to NFC tag');
      return false;
    } finally {
      try {
        if (NfcManager) {
          await NfcManager.cancelTechnologyRequest();
        }
      } catch (err) {
        console.warn('Cancel technology error:', err);
      }
    }
  }, [isSupported, isEnabled]);

  // NDEF 메시지에서 텍스트 추출
  const getTextFromTag = useCallback((tag: NfcTag | null): string | null => {
    if (!tag || !tag.ndefMessage || tag.ndefMessage.length === 0) {
      return null;
    }

    try {
      const ndefRecord = tag.ndefMessage[0];
      if (ndefRecord.tnf === 1 && ndefRecord.type) { // TNF_WELL_KNOWN
        const text = Ndef.text.decodePayload(ndefRecord.payload);
        return text;
      }
    } catch (err) {
      console.error('Text decoding error:', err);
    }

    return null;
  }, []);

  // NFC 설정 열기
  const openSettings = useCallback(async () => {
    try {
      if (!NfcManager) return;
      await NfcManager.goToNfcSetting();
    } catch (err) {
      console.error('Open settings error:', err);
      setError('Failed to open NFC settings');
    }
  }, []);

  // P2P 모드: 초기자 (데이터 전송)
  const initiatePeer = useCallback(async (message: string) => {
    if (!isSupported || !isEnabled) {
      setError('NFC is not supported or enabled');
      return false;
    }

    if (!NfcManager) {
      setError('NFC Manager not available');
      return false;
    }

    try {
      setError(null);
      setIsPeerMode(true);
      setPeerStatus({ messageStatus: 'sending', lastSentMessage: message });

      // NFC 피어 모드 시작
      try {
        await NfcManager.requestTechnology(NfcTech.IsoDep);
      } catch (err) {
        console.error('Request ISO-DEP error:', err);
        setError('Failed to initiate peer mode');
        setPeerStatus({ messageStatus: 'idle' });
        return false;
      }

      // 전송할 메시지 생성
      const messageData: P2PMessage = {
        id: Date.now().toString(),
        data: message,
        timestamp: Date.now(),
        deviceName: 'Device A',
      };

      // NDEF 메시지로 인코딩
      try {
        const ndefMessage = Ndef.encodeMessage([
          Ndef.textRecord(JSON.stringify(messageData)),
        ]);

        if (ndefMessage) {
          console.log('Peer mode initiated, message ready:', messageData);
          // 송신자에게는 메시지를 표시하지 않음 (수신자만 표시)
          setPeerStatus({ messageStatus: 'sent', lastSentMessage: message });
          return true;
        }

        return false;
      } catch (err) {
        console.error('Encode error:', err);
        setError('Failed to encode message');
        setPeerStatus({ messageStatus: 'idle' });
        return false;
      }
    } catch (err) {
      console.error('Peer mode error:', err);
      setError('Failed to initiate peer mode');
      setPeerStatus({ messageStatus: 'idle' });
      return false;
    } finally {
      try {
        if (NfcManager) {
          await NfcManager.cancelTechnologyRequest();
        }
      } catch (e) {
        console.warn('Cancel tech error:', e);
      }
      setIsPeerMode(false);
    }
  }, [isSupported, isEnabled]);

  // P2P 모드: 응답자 (데이터 수신)
  const respondPeer = useCallback(async () => {
    if (!isSupported || !isEnabled) {
      setError('NFC is not supported or enabled');
      return false;
    }

    if (!NfcManager) {
      setError('NFC Manager not available');
      return false;
    }

    try {
      setError(null);
      setIsPeerMode(true);
      setPeerStatus({ messageStatus: 'receiving' });

      // NFC 태그 이벤트 등록
      try {
        await NfcManager.registerTagEvent();
      } catch (err) {
        console.warn('Register tag event error:', err);
      }

      // NDEF 기술 요청
      try {
        await NfcManager.requestTechnology(NfcTech.Ndef);
      } catch (err) {
        console.error('Request technology error:', err);
        setError('Failed to receive peer message');
        setPeerStatus({ messageStatus: 'idle' });
        return false;
      }

      // 피어 기기로부터 데이터 수신
      try {
        const tagData = await NfcManager.getTag();

        if (tagData && tagData.ndefMessage && tagData.ndefMessage.length > 0) {
          const ndefRecord = tagData.ndefMessage[0];
          
          try {
            const payload = Ndef.text.decodePayload(ndefRecord.payload);
            const receivedMessage: P2PMessage = JSON.parse(payload);
            
            // 수신한 메시지 저장
            setPeerMessages([...peerMessages, receivedMessage]);
            setPeerMessage(receivedMessage);
            setPeerStatus({ messageStatus: 'received' });
            
            console.log('Received peer message:', receivedMessage);
            return true;
          } catch (parseErr) {
            console.error('Message parse error:', parseErr);
            setError('Failed to parse received message');
            setPeerStatus({ messageStatus: 'idle' });
            return false;
          }
        }

        setPeerStatus({ messageStatus: 'idle' });
        return false;
      } catch (err) {
        console.error('Get tag error:', err);
        setError('Failed to read tag data');
        setPeerStatus({ messageStatus: 'idle' });
        return false;
      }
    } catch (err) {
      console.error('Peer receive error:', err);
      setError('Failed to receive peer message');
      setPeerStatus({ messageStatus: 'idle' });
      return false;
    } finally {
      try {
        if (NfcManager) {
          await NfcManager.cancelTechnologyRequest();
        }
      } catch (e) {
        console.warn('Cancel tech error:', e);
      }

      try {
        if (NfcManager) {
          await NfcManager.unregisterTagEvent();
        }
      } catch (e) {
        console.warn('Unregister event error:', e);
      }

      setIsPeerMode(false);
    }
  }, [isSupported, isEnabled, peerMessages]);

  // P2P 모드 중지
  const stopPeerMode = useCallback(async () => {
    try {
      if (!NfcManager) return;

      try {
        await NfcManager.cancelTechnologyRequest();
      } catch (err) {
        console.warn('Cancel technology error:', err);
      }

      try {
        await NfcManager.unregisterTagEvent();
      } catch (err) {
        console.warn('Unregister event error:', err);
      }

      setIsPeerMode(false);
      setPeerMessage(null);
    } catch (err) {
      console.error('Stop peer mode error:', err);
    }
  }, []);

  // P2P 메시지 히스토리 초기화
  const clearPeerHistory = useCallback(() => {
    setPeerMessages([]);
  }, []);

  return {
    isSupported,
    isEnabled,
    tag,
    isReading,
    error,
    startReading,
    stopReading,
    writeText,
    getTextFromTag,
    openSettings,
    isPeerMode,
    peerMessage,
    peerMessages,
    peerStatus,
    initiatePeer,
    respondPeer,
    stopPeerMode,
    clearPeerHistory,
  };
};
