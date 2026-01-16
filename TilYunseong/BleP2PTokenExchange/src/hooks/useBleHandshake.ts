/* file: /src/hooks/useBleHandshake.ts */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { BleHandshake, PeerState } from '../ble/handshake';
import { HANDSHAKE_DEFAULT_MS } from '../ble/constants';
import { ensureBlePermissions } from '../permissions/blePermissions';

type PermissionState = 'unknown' | 'granted' | 'denied' | 'blocked';

export function useBleHandshake() {
  const engineRef = useRef<BleHandshake | null>(null);

  const [permissionState, setPermissionState] = useState<PermissionState>('unknown');
  const [isHandshakeActive, setIsHandshakeActive] = useState(false);

  const [myTokenHex, setMyTokenHex] = useState<string>('');
  const [isAdvertising, setIsAdvertising] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [peers, setPeers] = useState<Record<string, PeerState>>({});

  const stopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const syncFromSnapshot = (snap: {
    myTokenHex: string;
    isAdvertising: boolean;
    isScanning: boolean;
    peers: Record<string, PeerState>;
  }) => {
    setMyTokenHex(snap.myTokenHex);
    setIsAdvertising(snap.isAdvertising);
    setIsScanning(snap.isScanning);
    setPeers({ ...snap.peers });
  };

  useEffect(() => {
    const engine = new BleHandshake();
    engineRef.current = engine;
    setMyTokenHex(engine.getMyTokenHex());

    return () => {
      if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    // 앱 시작 시 권한 체크/요청
    (async () => {
      const res = await ensureBlePermissions();
      setPermissionState(res);
    })();
  }, []);

  const startHandshake = async (durationMs: number = HANDSHAKE_DEFAULT_MS) => {
    if (!engineRef.current) return;

    const res = await ensureBlePermissions();
    setPermissionState(res);
    if (res !== 'granted') return;

    setIsHandshakeActive(true);

    await engineRef.current.start((snap) => {
      syncFromSnapshot(snap);
    });

    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = setTimeout(() => {
      stopHandshake();
    }, durationMs);
  };

  const stopHandshake = async () => {
    if (!engineRef.current) return;
    if (stopTimerRef.current) clearTimeout(stopTimerRef.current);
    stopTimerRef.current = null;

    await engineRef.current.stop((snap) => {
      syncFromSnapshot(snap);
    });

    setIsHandshakeActive(false);
  };

  const api = useMemo(
    () => ({
      myTokenHex,
      peers,
      isAdvertising,
      isScanning,
      isHandshakeActive,
      permissionState,
      platform: Platform.OS,
      startHandshake,
      stopHandshake,
    }),
    [
      myTokenHex,
      peers,
      isAdvertising,
      isScanning,
      isHandshakeActive,
      permissionState,
    ],
  );

  return api;
}
