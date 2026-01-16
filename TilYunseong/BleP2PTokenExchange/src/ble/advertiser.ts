/* file: /src/ble/advertiser.ts */
import BleAdvertiser from 'react-native-ble-advertiser';
import { BLE_SERVICE_UUID } from './constants';

/**
 * react-native-ble-advertiser:
 * - startBroadcast(serviceUUIDs, manufacturerData?, serviceData?)
 * - stopBroadcast()
 *
 * 여기서는 manufacturerData에 base64 문자열을 넣고, 스캐너(ble-plx)가 manufacturerData를 읽어 파싱합니다.
 */
export class Advertiser {
  private running = false;

  public isRunning(): boolean {
    return this.running;
  }

  public async start(manufacturerDataB64: string): Promise<void> {
    // 이미 돌고 있으면 stop 후 재시작(프레임 로테이션용)
    if (this.running) {
      await this.stop();
    }

    await BleAdvertiser.broadcast(
      BLE_SERVICE_UUID,
      manufacturerDataB64,
      {
        includeDeviceName: false,
        advertiseMode: BleAdvertiser.ADVERTISE_MODE_BALANCED,
        txPowerLevel: BleAdvertiser.ADVERTISE_TX_POWER_MEDIUM,
        connectable: false,
      },
    );

    this.running = true;
  }

  public async stop(): Promise<void> {
    if (!this.running) return;
    try {
      await BleAdvertiser.stopBroadcast();
    } finally {
      this.running = false;
    }
  }
}
