/* file: /src/ble/handshake.ts */
import { Advertiser } from './advertiser';
import { Scanner, ScanEvent } from './scanner';
import { FrameType, ADVERTISING_ROTATION_MS } from './constants';
import { encodeFrameToManufacturerDataB64, parseManufacturerDataB64 } from './frames';
import { bytesToHex, randomBytes } from '../utils/encoding';

export type PeerState = {
  deviceId: string;
  peerTokenHex: string | null;

  seenPeerToken: boolean; // 내가 상대 TOKEN을 봄
  seenAckForMyToken: boolean; // 상대가 내 TOKEN을 봤음을 ACK로 확인

  confirmed: boolean; // seenPeerToken && seenAckForMyToken
  lastSeenAt: number;
};

export type HandshakeSnapshot = {
  myTokenHex: string;
  isAdvertising: boolean;
  isScanning: boolean;
  peers: Record<string, PeerState>;
};

export class BleHandshake {
  private advertiser = new Advertiser();
  private scanner = new Scanner();

  private myToken = randomBytes(16);
  private myTokenHex = bytesToHex(this.myToken);

  private peers: Record<string, PeerState> = {};

  private advTimer: ReturnType<typeof setInterval> | null = null;
  private advIndex = 0;

  public getMyTokenHex(): string {
    return this.myTokenHex;
  }

  public getSnapshot(): HandshakeSnapshot {
    return {
      myTokenHex: this.myTokenHex,
      isAdvertising: this.advertiser.isRunning(),
      isScanning: this.scanner.isScanning(),
      peers: this.peers,
    };
  }

  public async start(onChange: (snap: HandshakeSnapshot) => void): Promise<void> {
    await this.scanner.start((ev) => this.onScanEvent(ev, onChange));
    onChange(this.getSnapshot());
    this.startAdvertisingRotation(onChange);
  }

  public async stop(onChange: (snap: HandshakeSnapshot) => void): Promise<void> {
    this.stopAdvertisingRotation();

    await Promise.allSettled([this.advertiser.stop(), this.scanner.stop()]);

    onChange(this.getSnapshot());
  }

  public destroy(): void {
    this.stopAdvertisingRotation();
    this.scanner.destroy();
  }

  private startAdvertisingRotation(onChange: (snap: HandshakeSnapshot) => void): void {
    if (this.advTimer) return;

    const tick = async () => {
      const frameB64 = this.pickNextFrameB64();
      try {
        await this.advertiser.start(frameB64);
      } catch {
        // 광고 실패는 환경(권한/BT off)에 따라 발생 가능.
        // 스냅샷만 업데이트해서 UI가 상태를 반영하도록 둠.
      } finally {
        onChange(this.getSnapshot());
      }
    };

    // 즉시 1회
    void tick();

    this.advTimer = setInterval(() => {
      void tick();
    }, ADVERTISING_ROTATION_MS);
  }

  private stopAdvertisingRotation(): void {
    if (this.advTimer) {
      clearInterval(this.advTimer);
      this.advTimer = null;
    }
  }

  private pickNextFrameB64(): string {
    // 프레임 로테이션 정책:
    // - 2번 중 1번은 TOKEN(내 토큰)
    // - 나머지 1번은 ACK(상대 토큰들에 대해 라운드 로빈)
    // 상대가 없으면 계속 TOKEN만
    const peerList = Object.values(this.peers).filter((p) => p.peerTokenHex);

    const shouldSendToken = this.advIndex % 2 === 0 || peerList.length === 0;

    this.advIndex += 1;

    if (shouldSendToken) {
      return encodeFrameToManufacturerDataB64({
        type: FrameType.TOKEN,
        token: this.myToken,
      });
    }

    // ACK: 상대 토큰들 라운드로빈
    const idx = (this.advIndex / 2) % peerList.length;
    const target = peerList[Math.floor(idx)];
    const tokenBytes = target.peerTokenHex ? hexToBytesSafe(target.peerTokenHex) : null;

    if (!tokenBytes) {
      return encodeFrameToManufacturerDataB64({
        type: FrameType.TOKEN,
        token: this.myToken,
      });
    }

    return encodeFrameToManufacturerDataB64({
      type: FrameType.ACK,
      token: tokenBytes,
    });
  }

  private onScanEvent(ev: ScanEvent, onChange: (snap: HandshakeSnapshot) => void): void {
    const deviceId = ev.device.id;
    const now = Date.now();

    if (!this.peers[deviceId]) {
      this.peers[deviceId] = {
        deviceId,
        peerTokenHex: null,
        seenPeerToken: false,
        seenAckForMyToken: false,
        confirmed: false,
        lastSeenAt: now,
      };
    } else {
      this.peers[deviceId].lastSeenAt = now;
    }

    const md = ev.manufacturerDataB64;
    if (!md) {
      onChange(this.getSnapshot());
      return;
    }

    const frame = parseManufacturerDataB64(md);
    if (!frame) {
      onChange(this.getSnapshot());
      return;
    }

    if (frame.type === FrameType.TOKEN) {
      const peerTokenHex = bytesToHex(frame.token);
      // 내 토큰과 동일하면(자기 자신 스캔 등) 무시
      if (peerTokenHex === this.myTokenHex) {
        onChange(this.getSnapshot());
        return;
      }

      this.peers[deviceId].peerTokenHex = peerTokenHex;
      this.peers[deviceId].seenPeerToken = true;
    }

    if (frame.type === FrameType.ACK) {
      const ackedTokenHex = bytesToHex(frame.token);
      // 상대가 "내 토큰"에 대해 ACK를 보냈으면 -> 상대가 내 토큰을 봤다
      if (ackedTokenHex === this.myTokenHex) {
        this.peers[deviceId].seenAckForMyToken = true;
      }
    }

    // Confirm 조건
    const p = this.peers[deviceId];
    p.confirmed = p.seenPeerToken && p.seenAckForMyToken;

    onChange(this.getSnapshot());
  }
}

function hexToBytesSafe(hex: string): Uint8Array | null {
  try {
    const clean = hex.trim();
    if (clean.length !== 32) return null;
    const out = new Uint8Array(16);
    for (let i = 0; i < 16; i++) {
      out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    }
    return out;
  } catch {
    return null;
  }
}
